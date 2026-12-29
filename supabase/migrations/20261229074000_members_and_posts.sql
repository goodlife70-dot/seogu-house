-- 회원과 게시글, 권한 규칙(RLS)

-- API로 직접 부를 수 없는 곳에 권한 확인 함수를 둔다
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- 다른 사람에게 보여도 되는 정보
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null unique
    check (nickname = btrim(nickname) and char_length(nickname) between 2 and 12)
    check (nickname !~ '(운영자|관리자)')
);

-- 본인과 운영자만 보는 정보
create table public.members (
  id uuid primary key references public.profiles (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 30),
  phone text check (phone ~ '^[0-9-]{9,14}$'),
  status text not null default 'approved' check (status in ('pending', 'approved', 'suspended')),
  role text not null default 'member' check (role in ('member', 'admin')),
  agreed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.posts (
  id bigint generated always as identity primary key,
  board text not null check (board in ('market', 'visit')),
  title text,
  body text not null,
  share_status text,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint market_shape check (
    board <> 'market' or (
      title is not null and char_length(btrim(title)) between 1 and 60
      and char_length(btrim(body)) between 1 and 2000
      and share_status is not null and share_status in ('open', 'done')
    )
  ),
  constraint visit_shape check (
    board <> 'visit' or (
      title is null and share_status is null
      and char_length(btrim(body)) between 1 and 100
      and body !~ '[\n\r]'
    )
  )
);
create index posts_board_created_idx on public.posts (board, created_at desc);
create index posts_author_idx on public.posts (author_id);

create function private.can_write() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.members where id = (select auth.uid()) and status = 'approved'
  );
$$;
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.members
    where id = (select auth.uid()) and role = 'admin' and status = 'approved'
  );
$$;
revoke all on function private.can_write(), private.is_admin() from public, anon;
grant execute on function private.can_write(), private.is_admin() to authenticated;

-- 가입하면 회원 정보를 만든다. 상태와 권한은 가입자가 보낸 값을 쓰지 않는다.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if m ->> 'agreed' is distinct from 'true' or m ->> 'over14' is distinct from 'true' then
    raise exception 'consent_required';
  end if;
  insert into public.profiles (id, nickname) values (new.id, btrim(m ->> 'nickname'));
  insert into public.members (id, name, phone)
  values (new.id, btrim(m ->> 'name'), nullif(btrim(m ->> 'phone'), ''));
  return new;
end $$;
revoke all on function private.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
revoke all on function private.touch_updated_at() from public, anon, authenticated;
create trigger posts_touch before update on public.posts
  for each row execute function private.touch_updated_at();

-- 기본으로 열린 권한을 모두 거두고 필요한 것만 연다
revoke all on public.profiles, public.members, public.posts from anon, authenticated;
grant select on public.profiles, public.posts to anon, authenticated;
grant select on public.members to authenticated;
grant insert (board, title, body, share_status) on public.posts to authenticated;
grant update (title, body, share_status) on public.posts to authenticated;
grant delete on public.posts to authenticated;

alter table public.profiles enable row level security;
alter table public.members enable row level security;
alter table public.posts enable row level security;

create policy "별명은 누구나 본다" on public.profiles for select to anon, authenticated using (true);

create policy "회원 정보는 본인과 운영자만 본다" on public.members for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "비회원은 숨기지 않은 글을 본다" on public.posts for select to anon using (not hidden);
create policy "회원은 숨기지 않은 글과 자기 글을 본다" on public.posts for select to authenticated
  using (not hidden or author_id = (select auth.uid()) or (select private.is_admin()));
create policy "승인된 회원이 자기 이름으로 쓴다" on public.posts for insert to authenticated
  with check (author_id = (select auth.uid()) and (select private.can_write()));
create policy "글쓴이만 고친다" on public.posts for update to authenticated
  using (author_id = (select auth.uid()) and (select private.can_write()))
  with check (author_id = (select auth.uid()) and (select private.can_write()));
create policy "글쓴이와 운영자만 지운다" on public.posts for delete to authenticated
  using ((author_id = (select auth.uid()) and (select private.can_write())) or (select private.is_admin()));
