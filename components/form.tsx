"use client";
import { useActionState, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { login, signup, type FormState } from "@/app/auth-actions";
import { createPost, updatePost } from "@/app/community/actions";
import type { Board } from "@/lib/site";

export function Submit({ children, className = "btn primary wide" }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending}>{pending ? "잠시만요…" : children}</button>;
}

export function Alert({ state }: { state: FormState }) {
  const count = Object.keys(state.errors ?? {}).length;
  const message = state.message ?? (count ? `빠뜨리거나 고칠 곳이 ${count}군데 있어요. 빨간 글씨를 확인해 주세요.` : "");
  return <div role="alert" className={message ? "alert" : undefined}>{message}</div>;
}

type FieldProps = {
  state: FormState; name: string; label: string; hint?: string; type?: string; optional?: boolean;
  autoComplete?: string; multiline?: boolean; rows?: number; maxLength?: number; inputMode?: "email" | "tel"; initial?: string;
};
export function Field({ state, name, label, hint, type = "text", optional, multiline, rows = 9, initial, ...rest }: FieldProps) {
  const error = state.errors?.[name];
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined;
  const props = {
    id: name, name, defaultValue: type === "password" ? undefined : state.values?.[name] ?? initial,
    "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, ...rest,
  };
  return (
    <div className="field">
      <label htmlFor={name}>{label}{optional && <span className="optional"> (선택)</span>}</label>
      {hint && <p id={`${name}-hint`} className="hint">{hint}</p>}
      {multiline ? <textarea rows={rows} {...props} /> : <input type={type} {...props} />}
      {error && <p id={`${name}-error`} className="error">{error}</p>}
    </div>
  );
}

function Check({ state, name, children }: { state: FormState; name: string; children: ReactNode }) {
  const error = state.errors?.[name];
  return (
    <div className="field">
      <label className="check"><input type="checkbox" name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined} /><span>{children}</span></label>
      {error && <p id={`${name}-error`} className="error">{error}</p>}
    </div>
  );
}

export function SignupForm() {
  const [state, action] = useActionState(signup, {});
  if (state.notice) return <p className="notice" role="status">{state.notice}</p>;
  return (
    <form action={action} noValidate className="form">
      <Alert state={state} />
      <Field state={state} name="email" label="이메일" hint="로그인할 때 써요." type="email" inputMode="email" autoComplete="email" />
      <Field state={state} name="password" label="비밀번호" hint="8자 이상으로 적어 주세요." type="password" autoComplete="new-password" />
      <Field state={state} name="password2" label="비밀번호 한 번 더" type="password" autoComplete="new-password" />
      <Field state={state} name="nickname" label="별명" hint="글을 쓰면 이 이름이 보여요. 실명은 보이지 않아요." autoComplete="nickname" maxLength={12} />
      <Field state={state} name="name" label="이름" hint="운영자만 볼 수 있어요." autoComplete="name" maxLength={30} />
      <Field state={state} name="phone" label="전화번호" optional hint="운영자만 볼 수 있어요." type="tel" inputMode="tel" autoComplete="tel" maxLength={14} />
      <section className="consent" aria-label="개인정보 수집 안내">
        <h2>개인정보 수집 안내</h2>
        <dl>
          <dt>받는 정보</dt><dd>이메일, 비밀번호, 별명, 이름, 전화번호(선택)</dd>
          <dt>쓰는 곳</dt><dd>회원 확인, 게시판 운영, 필요한 연락</dd>
          <dt>보관 기간</dt><dd>탈퇴할 때까지</dd>
        </dl>
        <p>동의하지 않으셔도 글은 읽을 수 있어요. <Link href="/privacy">자세히 보기</Link></p>
      </section>
      <Check state={state} name="agreed">개인정보 수집에 동의합니다. (필수)</Check>
      <Check state={state} name="over14">만 14세 이상입니다. (필수)</Check>
      <Submit>회원가입</Submit>
      <p className="center">이미 회원이세요? <Link href="/login">로그인</Link></p>
    </form>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, {});
  return (
    <form action={action} noValidate className="form">
      <Alert state={state} />
      <input type="hidden" name="next" value={next} />
      <Field state={state} name="email" label="이메일" type="email" inputMode="email" autoComplete="email" />
      <Field state={state} name="password" label="비밀번호" type="password" autoComplete="current-password" />
      <Submit>로그인</Submit>
      <p className="center">처음이세요? <Link href="/signup">회원가입</Link></p>
    </form>
  );
}

type Initial = { id: number; title: string | null; body: string; share_status: string | null };
export function PostForm({ board, post }: { board: Board; post?: Initial }) {
  const [state, action] = useActionState(post ? updatePost : createPost, {});
  const status = state.values?.share_status ?? post?.share_status ?? "open";
  return (
    <form action={action} noValidate className="form">
      <Alert state={state} />
      <input type="hidden" name="board" value={board} />
      {post && <input type="hidden" name="id" value={post.id} />}
      {board === "market" ? (
        <>
          <Field state={state} name="title" label="제목" hint="예: 아이 자전거 나눠요" initial={post?.title ?? ""} maxLength={60} />
          <Field state={state} name="body" label="내용" hint="물건 상태와 받는 방법을 적어 주세요. 전화번호나 집 주소는 적지 마세요." initial={post?.body} multiline maxLength={2000} />
          {post && (
            <fieldset className="choices" key={status}>
              <legend>나눔 상태</legend>
              <label><input type="radio" name="share_status" value="open" defaultChecked={status === "open"} /> 나눔중</label>
              <label><input type="radio" name="share_status" value="done" defaultChecked={status === "done"} /> 완료</label>
            </fieldset>
          )}
        </>
      ) : (
        <Field state={state} name="body" label="한 줄 인사" hint="100자까지 쓸 수 있어요." initial={post?.body} maxLength={100} />
      )}
      <Submit>{post ? "고친 글 올리기" : "올리기"}</Submit>
      <Link className="btn secondary wide" href={post ? `/community/${post.id}` : `/community?board=${board}`}>취소</Link>
    </form>
  );
}

type DeleteProps = { id: number; title: string; action: (state: FormState, form: FormData) => Promise<FormState> };
/** 화면 안 확인창을 거쳐 지운다 */
export function DeleteButton({ id, title, action: remove }: DeleteProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action] = useActionState(remove, {});
  return (
    <>
      <button type="button" className="btn danger-text" onClick={() => dialog.current?.showModal()}>삭제</button>
      <dialog ref={dialog} aria-labelledby={`delete-${id}`}>
        <h2 id={`delete-${id}`}>{title}</h2>
        <p>지우면 되돌릴 수 없어요.</p>
        <Alert state={state} />
        <form action={action} className="row">
          <input type="hidden" name="id" value={id} />
          <button type="button" className="btn secondary" onClick={() => dialog.current?.close()}>그대로 두기</button>
          <Submit className="btn danger">지우기</Submit>
        </form>
      </dialog>
    </>
  );
}
