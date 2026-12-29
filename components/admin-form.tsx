"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import type { FormState } from "@/app/auth-actions";
import { prepareUpload, saveResource } from "@/app/admin/archive/actions";
import { Alert, Field, Submit } from "@/components/form";
import type { AdminField } from "@/lib/admin-fields";
import { fileError } from "@/lib/files";

type Action = (state: FormState, form: FormData) => Promise<FormState>;
type Props = {
  action: Action; fields: AdminField[]; initial?: Record<string, unknown>;
  hidden?: Record<string, string | number>; submit?: string; cancel: string; view?: string;
};

/** lib/admin-fields.ts의 정의대로 입력칸을 그린다 */
export function AdminForm({ action, fields, initial = {}, hidden = {}, submit = "저장", cancel, view }: Props) {
  const [state, run] = useActionState(action, {});
  return (
    <form action={run} noValidate className="form">
      <Alert state={state} />
      {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      {fields.map((f) => <AdminInput key={f.name} field={f} state={state} initial={initial[f.name]} />)}
      <p role="status" className={state.notice ? "notice" : undefined}>{state.notice}{state.notice && view && <> <Link href={view}>사이트에서 보기</Link></>}</p>
      <Submit>{submit}</Submit>
      <Link className="btn secondary wide" href={cancel}>돌아가기</Link>
    </form>
  );
}

function AdminInput({ field: f, state, initial }: { field: AdminField; state: FormState; initial: unknown }) {
  const error = state.errors?.[f.name];
  if (f.kind === "check") {
    const on = state.values ? state.values[f.name] === "on" : initial === true;
    return <div className="field"><label className="check"><input key={String(on)} type="checkbox" name={f.name} defaultChecked={on} /><span>{f.label}</span></label></div>;
  }
  if (f.kind === "choice") {
    const value = state.values?.[f.name] ?? initial ?? f.options?.[0].value;
    return (
      <fieldset className="choices" key={String(value)}>
        <legend>{f.label}</legend>
        {f.options?.map((o) => <label key={o.value}><input type="radio" name={f.name} value={o.value} defaultChecked={o.value === value} /> {o.label}</label>)}
        {error && <p className="error">{error}</p>}
      </fieldset>
    );
  }
  const rows = f.kind === "long" ? 12 : 3;
  return <Field state={state} name={f.name} label={f.label} hint={f.hint} optional={!f.required} multiline={f.kind === "long" || f.kind === "short"} rows={rows} initial={String(initial ?? "")} />;
}

/** 파일은 용량이 커서 우리 서버를 거치지 않고, 서버가 허락한 주소로 저장소에 바로 보낸다 */
export function UploadForm({ fields }: { fields: AdminField[] }) {
  const [error, setError] = useState("");
  async function upload(state: FormState, form: FormData): Promise<FormState> {
    const file = form.get("file");
    form.delete("file");
    const values = Object.fromEntries(fields.map((f) => [f.name, String(form.get(f.name) ?? "")]));
    const problem = file instanceof File && file.name ? fileError(file.name, file.size) : "올릴 파일을 골라 주세요.";
    setError(problem ?? "");
    if (problem || !(file instanceof File)) return { message: "파일을 확인해 주세요.", values };
    if (!values.title.trim()) return saveResource(state, form); // 빈칸 안내만 받는다
    const failed = { message: "파일을 올리지 못했어요. 인터넷 연결을 확인하고 파일을 다시 골라 주세요.", values };
    try {
      const ready = await prepareUpload(file.name, file.size);
      if ("message" in ready) return { message: ready.message, values };
      const sent = await fetch(ready.url, { method: "PUT", body: file, headers: { "content-type": ready.type, "cache-control": "max-age=60" } });
      if (!sent.ok) return failed;
      form.set("file_path", ready.path);
      form.set("file_name", file.name);
    } catch { return failed; }
    return saveResource(state, form);
  }
  const [state, run] = useActionState(upload, {});
  return (
    <form action={run} noValidate className="form">
      <Alert state={state} />
      <div className="field">
        <label htmlFor="file">파일</label>
        <p id="file-hint" className="hint">20MB까지 올릴 수 있어요. 누구나 받을 수 있으니 이름이나 연락처가 든 파일은 올리지 마세요.</p>
        <input id="file" name="file" type="file" aria-describedby="file-hint" aria-invalid={error ? true : undefined} />
        {error && <p className="error">{error}</p>}
      </div>
      {fields.map((f) => <AdminInput key={f.name} field={f} state={state} initial="" />)}
      <Submit>올리기</Submit>
      <Link className="btn secondary wide" href="/admin/archive">돌아가기</Link>
    </form>
  );
}

/** 누르면 바로 실행되는 작은 버튼. 되돌릴 수 있는 일에만 쓴다. */
export function QuickButton({ action, hidden, children }: { action: Action; hidden: Record<string, string | number>; children: string }) {
  const [state, run] = useActionState(action, {});
  return (
    <form action={run}>
      {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <Submit className="btn secondary">{children}</Submit>
      <Alert state={state} />
    </form>
  );
}
