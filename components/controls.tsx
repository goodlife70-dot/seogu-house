"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Archive, HeartHandshake, House, Megaphone, Menu, MessagesSquare, X } from "lucide-react";
import { nav, tabs } from "@/lib/site";

const icons = [House, Megaphone, HeartHandshake, MessagesSquare, Archive];
const current = (path: string, href: string) =>
  (href === "/" ? path === "/" : path.startsWith(href)) ? ("page" as const) : undefined;

export function TopNav() {
  const path = usePathname();
  return <nav className="top-nav" aria-label="주 메뉴">{nav.map((n) => <Link key={n.href} href={n.href} aria-current={current(path, n.href)}>{n.label}</Link>)}</nav>;
}

export function BottomTabs() {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="아래 메뉴">
      {tabs.map((n, i) => {
        const Icon = icons[i];
        return <Link key={n.href} href={n.href} aria-current={current(path, n.href)}><Icon aria-hidden size={24} />{n.label}</Link>;
      })}
    </nav>
  );
}

export function TextSize() {
  const [large, setLarge] = useState(false);
  useEffect(() => setLarge(document.documentElement.dataset.size === "large"), []);
  function toggle() {
    const next = !large;
    setLarge(next);
    document.documentElement.dataset.size = next ? "large" : "normal";
    try { localStorage.setItem("text-size", next ? "large" : "normal"); } catch { /* 저장이 막힌 브라우저 */ }
  }
  return <button type="button" className="size-btn" aria-pressed={large} aria-label="글자 크게" onClick={toggle}>{large ? "가−" : "가+"}</button>;
}

export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="mobile-menu" onKeyDown={(e) => { if (e.key === "Escape" && open) { setOpen(false); button.current?.focus(); } }}>
      <button ref={button} type="button" aria-expanded={open} aria-controls="menu-panel" onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden /> : <Menu aria-hidden />}메뉴
      </button>
      <div id="menu-panel" hidden={!open} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>{children}</div>
    </div>
  );
}

export function CopyAccount({ value }: { value: string }) {
  const [message, setMessage] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(value); setMessage("계좌번호를 복사했어요."); }
    catch { setMessage("복사하지 못했어요. 번호를 길게 눌러 복사해 주세요."); }
  }
  return <><button type="button" className="btn primary wide" onClick={copy}>계좌번호 복사</button><p role="status" className="center">{message}</p></>;
}
