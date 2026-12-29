import Link from "next/link";
import { HomePrograms, MainNotice } from "@/components/home-news";
import { PostList } from "@/components/posts";
import { ProgramCards } from "@/components/programs";
import { Village } from "@/components/village";
import { Visit } from "@/components/visit";
import { getSite } from "@/lib/content";
import { latestPosts } from "@/lib/posts";

export default async function Home() {
  const [site, posts] = await Promise.all([getSite(), latestPosts()]);
  return (
    <>
      <section className="hero">
        <div className="hero-in">
          <div className="hero-text">
            <h1 className="lines">{site.hero_title}</h1>
            <p>{site.hero_text}</p>
            <a className="btn light" href="#programs">프로그램 보기</a>
          </div>
          <div className="hero-art"><Village /></div>
        </div>
      </section>
      <MainNotice />
      <div className="page">
        <section id="programs">
          <div className="section-head"><h2>함께해요, 프로그램</h2></div>
          <HomePrograms />
        </section>
        <section>
          <div className="section-head"><h2>함께하는 일</h2></div>
          <ProgramCards showAll />
        </section>
        <section>
          <div className="section-head"><h2>회원마당 새 글</h2><Link href="/community">더 보기</Link></div>
          {posts === null ? <p className="empty">지금은 새 글을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>
            : posts.length ? <PostList posts={posts} showBoard />
            : <div className="empty"><strong>아직 글이 없어요</strong><p>첫 글의 주인공이 되어 주세요.</p></div>}
        </section>
        <section className="who">
          <h2>서구민중의집은 어떤 곳인가요?</h2>
          <p className="lines">{site.who_text}</p>
          <Link className="btn secondary" href="/about">단체소개 보기</Link>
        </section>
        <Visit />
      </div>
    </>
  );
}
