import { useRef } from 'react';
import { CHAPTERS } from '../data/messages';
import Doodle from './Doodle';
import { Check } from '@phosphor-icons/react';
import { gsap, SplitText, useGSAP } from '../lib/gsap';
import { sound } from '../lib/audio';
import './Chapters.css';

export default function Chapters() {
  const section = useRef(null);

  useGSAP(
    () => {
      const leaves = gsap.utils.toArray('.leaf');
      const splits = leaves.map((leaf) => SplitText.create(leaf.querySelectorAll('.leaf-title, .leaf-body'), { type: 'words', mask: 'words' }));
      const n = leaves.length;

      gsap.set(leaves, { zIndex: (i) => n - i });
      gsap.set(splits.slice(1).flatMap((s) => s.words), { yPercent: 110, opacity: 0 });
      gsap.set('.leaf .doodle .ink', { drawSVG: '0%' });
      gsap.set('.leaf .doodle .wash', { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      const bloom = { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' };

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * (n + 0.4)}`,
          pin: '.chapters-pin',
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // first page writes itself in
      tl.to(leaves[0].querySelectorAll('.leaf-front .doodle .ink'), { drawSVG: '100%', duration: 0.35, stagger: 0.1 }, 0).to(
        leaves[0].querySelectorAll('.leaf-front .doodle .wash'),
        bloom,
        0.2
      );

      leaves.forEach((leaf, i) => {
        if (i === n - 1) return;
        const at = 0.4 + i;
        const shade = leaf.querySelector('.leaf-front .shade');
        const backShade = leaf.querySelector('.leaf-back .shade');
        tl.to(leaf, { rotateY: -180, duration: 1, ease: 'power1.inOut' }, at)
          .fromTo(shade, { opacity: 0 }, { opacity: 0.35, duration: 0.5 }, at)
          .fromTo(backShade, { opacity: 0.35 }, { opacity: 0, duration: 0.5 }, at + 0.5)
          .set(leaf, { zIndex: 100 + i }, at + 0.5)
          .call(() => sound.flip(), null, at + 0.15)
          .fromTo('.chapter-progress i', { scaleX: i / (n - 1) }, { scaleX: (i + 1) / (n - 1), duration: 1 }, at);
        // the page underneath reveals its words and doodle
        const next = leaves[i + 1];
        tl.to(splits[i + 1].words, { yPercent: 0, opacity: 1, stagger: 0.012, duration: 0.3, ease: 'power3.out' }, at + 0.45).to(
          next.querySelectorAll('.leaf-front .doodle .ink'),
          { drawSVG: '100%', duration: 0.4, stagger: 0.08 },
          at + 0.55
        );
        tl.to(next.querySelectorAll('.leaf-front .doodle .wash'), bloom, at + 0.75);
        tl.to(leaf.querySelectorAll('.leaf-back .doodle .ink'), { drawSVG: '100%', duration: 0.4, stagger: 0.08 }, at + 0.6).to(
          leaf.querySelectorAll('.leaf-back .doodle .wash'),
          bloom,
          at + 0.8
        );
      });
      tl.to({}, { duration: 0.4 });

      return () => splits.forEach((s) => s.revert());
    },
    { scope: section }
  );

  return (
    <section className="chapters" id="book" ref={section}>
      <div className="chapters-pin">
        <div className="chapters-head wrap">
          <h2 className="chapters-title">The semester, as a component.</h2>
          <span className="code-chip">{'<Semester year={2026} />'}</span>
        </div>

        <div className="book-spread">
          <div className="spread-left-base">
            <span className="hand">to be continued…</span>
            <Doodle type="arrow" size={90} />
          </div>
          {CHAPTERS.map((c, i) => (
            <div className="leaf" key={c.no}>
              <div className="leaf-face leaf-front">
                <div className="leaf-top">
                  <span className="leaf-no">{c.no}</span>
                  <span className="code-chip">{c.code}</span>
                </div>
                <span className="eyebrow">{c.month}</span>
                <h3 className="display leaf-title">{c.title}</h3>
                <p className="leaf-body">{c.body}</p>
                <Doodle type={c.doodle} className="leaf-doodle" size={110} />
                <span className="leaf-page">p. {String(i * 2 + 1).padStart(2, '0')}</span>
                <div className="shade" />
              </div>
              <div className="leaf-face leaf-back">
                <span className="leaf-back-month hand">{c.month}</span>
                <Doodle type={c.doodle} size={170} />
                <span className="leaf-back-done">
                  <Check size={12} weight="bold" /> {c.code} done
                </span>
                <span className="leaf-page left">p. {String(i * 2 + 2).padStart(2, '0')}</span>
                <div className="shade" />
              </div>
            </div>
          ))}
        </div>

        <div className="chapter-progress wrap">
          <span>Aug</span>
          <div className="track">
            <i />
          </div>
          <span>Dec</span>
        </div>
      </div>
    </section>
  );
}
