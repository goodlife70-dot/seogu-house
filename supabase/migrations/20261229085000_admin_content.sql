-- 관리자가 고치는 사이트 내용과 관리 기능. 읽기는 누구나, 쓰기는 관리자만 한다.

-- 사이트 전체에 쓰는 글과 연락처. 줄은 하나뿐이다. 빈 글은 화면에 "준비 중"으로 나온다.
create table public.site_content (
  id boolean primary key default true check (id),
  hero_title text not null check (char_length(btrim(hero_title)) between 1 and 40),
  hero_text text not null check (char_length(btrim(hero_text)) between 1 and 100),
  who_text text not null check (char_length(btrim(who_text)) between 1 and 200),
  about_lead text not null check (char_length(btrim(about_lead)) between 1 and 200),
  about_history text not null default '' check (char_length(about_history) <= 5000),
  about_greeting text not null default '' check (char_length(about_greeting) <= 5000),
  about_people text not null default '' check (char_length(about_people) <= 5000),
  address text not null check (char_length(btrim(address)) between 1 and 100),
  phone text not null check (phone ~ '^[0-9-]{9,14}$'),
  hours text not null default '' check (char_length(hours) <= 200),
  donate_text text not null check (char_length(btrim(donate_text)) between 1 and 200),
  bank text not null check (char_length(btrim(bank)) between 1 and 20),
  account text not null check (account ~ '^[0-9-]{8,30}$'),
  account_holder text not null check (char_length(btrim(account_holder)) between 1 and 30),
  privacy text not null check (char_length(btrim(privacy)) between 1 and 10000),
  updated_at timestamptz not null default now()
);

-- 지금 사이트에 나오는 문장을 그대로 옮긴다
insert into public.site_content
  (hero_title, hero_text, who_text, about_lead, address, phone, donate_text, bank, account, account_holder, privacy)
values (
  E'동네 사람들이\n만나고 나누는 집',
  '아이부터 어르신까지, 누구나 편하게 들러 주세요.',
  '이웃이 만나 배우고, 나누고, 함께 돌보는 우리 동네 사랑방입니다.',
  '민중의 집은 주민-노동자가 생활연대의 주체가 되는 공동체 공간입니다.',
  '인천시 서해구 석남로66, 1층',
  '032-573-2341',
  '보내 주시는 마음으로 동네의 문을 열어 둡니다.',
  '신한은행', '100-029-345729', '서구민중의집',
  E'아직 초안이에요. 정식으로 문을 열기 전에 내용을 확정합니다.\n\n# 받는 정보와 쓰는 곳\n회원가입 때 이메일, 비밀번호, 별명, 이름을 받고, 원하시면 전화번호도 받습니다. 회원 확인, 게시판 운영, 필요한 연락에만 씁니다.\n\n# 보관 기간\n탈퇴할 때까지 보관하고, 탈퇴하면 지웁니다. 쓰신 글도 함께 지워집니다.\n\n# 누가 볼 수 있나요\n별명과 글은 누구나 볼 수 있습니다. 이름, 전화번호, 이메일은 본인과 운영자만 봅니다. 비밀번호는 암호화되어 운영자도 볼 수 없습니다.\n\n# 맡겨 두는 곳\n회원 정보와 글은 Supabase의 서울 지역 서버에 저장합니다.\n\n# 만 14세 미만\n보호자 동의가 필요하므로 온라인으로 가입할 수 없습니다. 전화로 문의해 주세요.\n\n# 고치거나 탈퇴하려면\n032-573-2341으로 전화해 주시면 본인 확인 후 처리합니다.'
);

-- 7개 사업. 이름과 순서는 정해져 있고 소개 글만 고친다.
create table public.businesses (
  id text primary key check (id ~ '^[a-z-]{2,30}$'),
  sort smallint not null unique,
  name text not null unique,
  summary text not null default '' check (char_length(summary) <= 60 and summary !~ '[\n\r]'),
  body text not null default '' check (char_length(body) <= 5000),
  updated_at timestamptz not null default now()
);
insert into public.businesses (id, sort, name) values
  ('sarangbang', 1, '동네사랑방'), ('dream-class', 2, '발달장애꿈꾸는교실'), ('korean-school', 3, '이주민한국어학교'),
  ('care', 4, '마을통합돌봄'), ('hiking', 5, '민중산악회'), ('solidarity', 6, '지역생활연대'), ('union', 7, '노동조합과함께');

create table public.notices (
  id bigint generated always as identity primary key,
  category text not null check (category in ('notice', 'event', 'news')),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notices_order_idx on public.notices (pinned desc, created_at desc);

create table public.programs (
  id bigint generated always as identity primary key,
  business_id text not null references public.businesses (id),
  title text not null check (char_length(btrim(title)) between 1 and 60),
  schedule text not null check (char_length(btrim(schedule)) between 1 and 60),
  place text not null default '' check (char_length(place) <= 60),
  target text not null check (char_length(btrim(target)) between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index programs_business_idx on public.programs (business_id, created_at desc);

create table public.resources (
  id bigint generated always as identity primary key,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 300),
  file_path text not null unique check (file_path ~ '^[0-9a-f-]{36}\.[a-z0-9]{2,5}$'),
  file_name text not null check (char_length(file_name) between 1 and 200),
  file_size bigint not null check (file_size > 0),
  created_at timestamptz not null default now()
);

create trigger site_content_touch before update on public.site_content for each row execute function private.touch_updated_at();
create trigger businesses_touch before update on public.businesses for each row execute function private.touch_updated_at();
create trigger notices_touch before update on public.notices for each row execute function private.touch_updated_at();
create trigger programs_touch before update on public.programs for each row execute function private.touch_updated_at();

-- 기본으로 열린 권한을 모두 거두고 필요한 것만 연다
revoke all on public.site_content, public.businesses, public.notices, public.programs, public.resources from anon, authenticated;
grant select on public.site_content, public.businesses, public.notices, public.programs, public.resources to anon, authenticated;
grant update (hero_title, hero_text, who_text, about_lead, about_history, about_greeting, about_people, address, phone, hours,
  donate_text, bank, account, account_holder, privacy) on public.site_content to authenticated;
grant update (summary, body) on public.businesses to authenticated;
grant insert (category, title, body, pinned), update (category, title, body, pinned), delete on public.notices to authenticated;
grant insert (business_id, title, schedule, place, target), update (business_id, title, schedule, place, target), delete on public.programs to authenticated;
grant insert (title, description, file_path, file_name, file_size), delete on public.resources to authenticated;

alter table public.site_content enable row level security;
alter table public.businesses enable row level security;
alter table public.notices enable row level security;
alter table public.programs enable row level security;
alter table public.resources enable row level security;

create policy "누구나 본다" on public.site_content for select to anon, authenticated using (true);
create policy "누구나 본다" on public.businesses for select to anon, authenticated using (true);
create policy "누구나 본다" on public.notices for select to anon, authenticated using (true);
create policy "누구나 본다" on public.programs for select to anon, authenticated using (true);
create policy "누구나 본다" on public.resources for select to anon, authenticated using (true);

create policy "관리자만 고친다" on public.site_content for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "관리자만 고친다" on public.businesses for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "관리자만 쓴다" on public.notices for insert to authenticated with check ((select private.is_admin()));
create policy "관리자만 고친다" on public.notices for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "관리자만 지운다" on public.notices for delete to authenticated using ((select private.is_admin()));
create policy "관리자만 쓴다" on public.programs for insert to authenticated with check ((select private.is_admin()));
create policy "관리자만 고친다" on public.programs for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "관리자만 지운다" on public.programs for delete to authenticated using ((select private.is_admin()));
create policy "관리자만 올린다" on public.resources for insert to authenticated with check ((select private.is_admin()));
create policy "관리자만 지운다" on public.resources for delete to authenticated using ((select private.is_admin()));

-- 회원 정지와 해제. 역할(role)은 여기서 바꿀 수 없고, 관리자가 자기 자신을 정지할 수도 없다.
grant update (status) on public.members to authenticated;
create policy "관리자만 다른 회원의 상태를 바꾼다" on public.members for update to authenticated
  using ((select private.is_admin()) and id <> (select auth.uid()))
  with check ((select private.is_admin()) and id <> (select auth.uid()));

-- 글 숨기기. 관리자도 남의 글 내용은 고칠 수 없으므로 숨김 표시만 바꾸는 함수를 따로 둔다.
create function private.set_post_hidden(post_id bigint, hide boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'admin_only' using errcode = '42501'; end if;
  update public.posts set hidden = hide where id = post_id;
  return found;
end $$;
create function public.set_post_hidden(post_id bigint, hide boolean) returns boolean
language sql security invoker set search_path = '' as $$ select private.set_post_hidden(post_id, hide) $$;
revoke all on function private.set_post_hidden(bigint, boolean), public.set_post_hidden(bigint, boolean) from public, anon;
grant execute on function private.set_post_hidden(bigint, boolean), public.set_post_hidden(bigint, boolean) to authenticated;

-- 숨김만 바꿀 때는 "고친 글"로 보이지 않게 한다
drop trigger posts_touch on public.posts;
create trigger posts_touch before update of title, body, share_status on public.posts
  for each row execute function private.touch_updated_at();

-- 자료실 파일. 누구나 내려받고 관리자만 올리고 지운다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values (
  'archive', 'archive', true, 20971520,
  array['application/pdf', 'application/x-hwp', 'application/hwp+zip', 'application/zip', 'image/jpeg', 'image/png',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation']
);
create policy "자료실 파일은 관리자만 올린다" on storage.objects for insert to authenticated
  with check (bucket_id = 'archive' and (select private.is_admin()));
create policy "자료실 파일 목록은 관리자만 본다" on storage.objects for select to authenticated
  using (bucket_id = 'archive' and (select private.is_admin()));
create policy "자료실 파일은 관리자만 지운다" on storage.objects for delete to authenticated
  using (bucket_id = 'archive' and (select private.is_admin()));
