import { about, blog, contact, education, experience, projects, site } from "@/content/site";
import Rich from "@/components/Rich";
import { getPosts } from "@/lib/blog";
import { getBuildInfo } from "@/lib/build";
import SceneLoader from "@/components/SceneLoader";
import Intro from "@/components/Intro";
import Motion from "@/components/Motion";
import Typed from "@/components/Typed";
import ShootingFacts from "@/components/ShootingFacts";
import ProjectsGrid from "@/components/ProjectsGrid";
import JsonLd from "@/components/JsonLd";
import { Clock, Hud, SideNav } from "@/components/Chrome";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default async function Home() {
  const [posts, build] = await Promise.all([getPosts(), getBuildInfo()]);

  return (
    <>
      <JsonLd posts={posts} modified={build.date} />
      <a className="skip" href="#about">Skip to content</a>
      <SceneLoader />
      <div className="vignette" aria-hidden="true" />
      <Intro />
      <Motion />
      <ShootingFacts />

      <header className="topbar">
        <a href="#hero" className="logo" aria-label={`${site.name} — home`}>SHREYANSH<b>.</b>DEV</a>
        <p className="status"><i aria-hidden="true" />SYSTEM ONLINE · <Clock /> IST</p>
      </header>
      <SideNav />
      <Hud />

      <main id="main">
        {/* ───────── HERO ───────── */}
        <section id="hero" className="hero" aria-label="Introduction">
          <div className="hero__inner">
            <p className="kicker" data-hero>{"// hello, earthling"}</p>
            <h1 className="hero__title">
              I&apos;m <span className="grad">{site.name}</span>
              <span className="sr-only">, {site.role} at {site.company}</span>
            </h1>
            <p className="hero__sub" data-hero><Typed phrases={site.typed} /></p>
            <p className="hero__cue" data-hero aria-hidden="true"><span className="mouse" />SCROLL TO FLY INTO THE SUN</p>
          </div>
        </section>

        {/* ───────── ABOUT (the sun) ───────── */}
        <section id="about" className="sec sec--right" aria-labelledby="about-title">
          <div className="panel">
            <p className="sec__num">01 / THE SUN</p>
            <h2 id="about-title" data-split>About me</h2>
            <p className="lead" data-reveal>{about.headline}</p>
            {about.paragraphs.map((p) => <p key={p.slice(0, 20)} data-reveal>{p}</p>)}
            <dl className="stats">
              {about.stats.map((s) => (
                <div key={s.label} className="stat" data-reveal>
                  <dt>{s.label}</dt>
                  <dd><span {...(typeof s.value === "number" ? { "data-count": s.value } : {})}>{s.value}</span>{s.suffix}</dd>
                </div>
              ))}
            </dl>
            <h3 className="skills__title" data-reveal>{"// toolkit"}</h3>
            <dl className="skills">
              {about.skillGroups.map((g) => (
                <div key={g.label} className="skills__row" data-reveal>
                  <dt>{g.label}</dt>
                  <dd><ul className="tags tags--lg">{g.items.map((t) => <li key={t}>{t}</li>)}</ul></dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ───────── EXPERIENCE (mars) ───────── */}
        <section id="experience" className="sec sec--left" aria-labelledby="exp-title">
          <div className="panel panel--wide">
            <p className="sec__num">02 / PLANET CAREER</p>
            <h2 id="exp-title" data-split>Experience</h2>
            <p className="sec__sub">{"// mission log: work, then where it all started"}</p>
            <div className="timeline">
              <span className="timeline__track" aria-hidden="true"><span className="timeline__fill" /></span>
              <ol className="timeline__list">
              {experience.map((j) => (
                <li key={j.role + j.company} className="job" data-reveal>
                  <article className="card">
                    <p className="job__period">{j.period} · {j.location}</p>
                    <h3>{j.role}</h3>
                    <p className="job__co">@ {j.company}</p>
                    <ul className="job__points">{j.points.map((p) => <li key={p}><Rich text={p} /></li>)}</ul>
                    <ul className="tags" aria-label="Tech used">{j.tech.map((t) => <li key={t}>{t}</li>)}</ul>
                  </article>
                </li>
              ))}
                <li className="job job--edu" data-reveal>
                  <article className="card">
                    <p className="job__period">{education.period} · {education.location}</p>
                    <h3>{education.degree}</h3>
                    <p className="job__co">@ {education.school}</p>
                    <ul className="job__points">{education.points.map((p) => <li key={p}><Rich text={p} /></li>)}</ul>
                  </article>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* ───────── PROJECTS (saturn) ───────── */}
        <section id="projects" className="sec sec--left" aria-labelledby="proj-title">
          <div className="panel panel--wide">
            <p className="sec__num">03 / RINGWORLD</p>
            <h2 id="proj-title" data-split>Projects</h2>
            <p className="sec__sub">{"// tap a moon for the full mission report"}</p>
            <ProjectsGrid projects={projects} />
          </div>
        </section>

        {/* ───────── BLOG (neptune) ───────── */}
        <section id="blog" className="sec sec--right" aria-labelledby="blog-title">
          <div className="panel panel--wide">
            <p className="sec__num">04 / DEEP SIGNAL</p>
            <h2 id="blog-title" data-split>Blog</h2>
            <p className="sec__sub">{"// transmissions from "}{blog.host}</p>
            <ul className="posts">
              {posts.map((p, i) => (
                <li key={p.url} data-reveal>
                  <article className="post card">
                    <p className="post__sig"><i aria-hidden="true" />TRANSMISSION #{String(posts.length - i).padStart(3, "0")}</p>
                    <h3><a href={p.url} target="_blank" rel="noopener">{p.title}</a></h3>
                    <p>{p.description}</p>
                    <ul className="tags" aria-label="Topics">{p.tags.map((t) => <li key={t}>#{t}</li>)}</ul>
                    <p className="post__meta"><time dateTime={p.date}>{fmtDate(p.date)}</time><span aria-hidden="true">read ↗</span></p>
                  </article>
                </li>
              ))}
              {posts.length < 3 && (
                <li data-reveal>
                  <div className="card incoming"><span className="radar" aria-hidden="true" />scanning for new transmissions…<br /><small>more posts coming soon</small></div>
                </li>
              )}
            </ul>
            <p data-reveal><a className="btn" href={`https://${blog.host}`} target="_blank" rel="noopener">Read everything on Hashnode ↗</a></p>
          </div>
        </section>

        {/* ───────── CONTACT (earth) ───────── */}
        <section id="contact" className="sec sec--center" aria-labelledby="contact-title">
          <div className="panel panel--center">
            <p className="sec__num">05 / HOME BASE</p>
            <h2 id="contact-title" className="contact__title" data-split>Houston, let&apos;s talk.</h2>
            <p className="lead" data-reveal>Got a project, a role, or a bug that&apos;s been haunting you? My inbox is open.</p>
            <ul className="socials" data-reveal>
              <li>
                <a className="btn btn--primary" target="_blank" rel="noopener noreferrer"
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contact.email)}`}>✉️ Send email</a>
              </li>
              {contact.links.map((l) => <li key={l.href}><a className="btn" href={l.href} target="_blank" rel="noopener me">{l.label} ↗</a></li>)}
              {contact.resume && <li><a className="btn" href={contact.resume}>Resume ↓</a></li>}
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>Built with Next.js, Three.js &amp; GSAP · © {build.year} {site.name}</p>
      </footer>
    </>
  );
}
