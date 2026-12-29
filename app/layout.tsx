import type { Metadata, Viewport } from "next";
import { Gowun_Dodum, Noto_Sans_KR } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { BottomTabs, MobileMenu, TextSize, TopNav } from "@/components/controls";
import { getMe } from "@/lib/supabase/server";
import { nav, site } from "@/lib/site";
import { logout } from "./auth-actions";
import "./globals.css";

const title = Gowun_Dodum({ weight: "400", variable: "--font-title", preload: false });
const body = Noto_Sans_KR({ weight: ["400", "700"], variable: "--font-body", preload: false });

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: "아이부터 어르신까지, 동네 사람들이 만나고 나누는 서구민중의집입니다.",
  robots: { index: false }, // 일반 공개 전까지 검색에 나오지 않게 한다
};
export const viewport: Viewport = { themeColor: "#1F5137" };

const restoreSize = `try{if(localStorage.getItem("text-size")==="large")document.documentElement.dataset.size="large"}catch(e){}`;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const me = await getMe();
  const account = me ? (
    <><span className="hello">{me.nickname} 님</span><form action={logout}><button className="account-link">로그아웃</button></form></>
  ) : (
    <><Link className="account-link" href="/login">로그인</Link><Link className="account-link strong" href="/signup">회원가입</Link></>
  );
  return (
    <html lang="ko" className={`${title.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: restoreSize }} />
        <a className="skip" href="#main">본문으로 가기</a>
        <header className="site-header">
          <div className="bar">
            <Link href="/" className="logo">{site.name}</Link>
            <TopNav />
            <div className="account">{account}</div>
            <TextSize />
            <MobileMenu>
              {nav.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
              <Link href="/donate">후원 안내</Link>
              <div className="account">{account}</div>
            </MobileMenu>
          </div>
        </header>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer>
          <div className="footer-in">
            <strong>{site.name}</strong>
            <p>{site.address}<br />전화 <a href={`tel:${site.phone}`}>{site.phone}</a><br />운영시간은 전화로 확인해 주세요.</p>
            <p><Link href="/donate">후원 안내</Link><Link href="/privacy">개인정보 처리방침</Link></p>
          </div>
        </footer>
        <BottomTabs />
      </body>
    </html>
  );
}
