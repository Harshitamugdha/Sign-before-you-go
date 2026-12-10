import { lazy, Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import SplitText from './reactbits/SplitText';
import CircularText from './reactbits/CircularText';
import Magnet from './reactbits/Magnet';
import { GraduationCap, PenNib } from '@phosphor-icons/react';
import { scrollToTarget } from '../lib/scroll';
import { gsap, useGSAP } from '../lib/gsap';
import useInViewport from '../three/useInViewport';
import './Hero.css';

const Yearbook = lazy(() => import('../three/Yearbook'));

export default function Hero({ ready }) {
  const section = useRef(null);
  const sticky = useRef(null);
  const progress = useRef(0);
  const visible = useInViewport(section, '0px');

  useGSAP(
    () => {
      // scroll drives the book: open cover → flip pages → dive into the page
      gsap.to(progress, {
        current: 1,
        ease: 'none',
        scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
      });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
      });
      tl.to('.hero-copy', { yPercent: -30, opacity: 0, filter: 'blur(8px)', duration: 0.18, ease: 'power2.in' }, 0.04)
        .to('.hero-badge', { opacity: 0, y: 40, duration: 0.1 }, 0.02)
        .fromTo('.hero-cap-1', { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.06 }, 0.16)
        .to('.hero-cap-1', { opacity: 0, x: 30, duration: 0.06 }, 0.36)
        .fromTo('.hero-cap-2', { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.06 }, 0.42)
        .to('.hero-cap-2', { opacity: 0, x: 30, duration: 0.06 }, 0.72)
        .fromTo('.hero-cap-3', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.06 }, 0.8)
        .to('.hero-cap-3', { opacity: 0, duration: 0.05 }, 0.95)
        .to('.hero-white', { opacity: 1, duration: 0.06, ease: 'none' }, 0.94);
    },
    { scope: section }
  );

  // chip, intro and button arrive after the headline has written itself in
  useGSAP(
    () => {
      if (!ready) return;
      gsap.from('.hero-meta, .hero-lede, .hero-cta', { opacity: 0, y: 20, stagger: 0.12, duration: 0.9, ease: 'power3.out', delay: 0.5 });
      // highlighter swipes across the two things the wall is about
      gsap.fromTo('.hero-lede .hl', { '--hl-x': 0 }, { '--hl-x': 1, duration: 0.7, stagger: 0.35, ease: 'power2.inOut', delay: 1.4 });
    },
    { scope: section, dependencies: [ready] }
  );

  return (
    <section className="hero" id="top" ref={section}>
      <div className="hero-sticky" ref={sticky}>
        <div className="hero-canvas">
          {ready && (
            <Canvas
              shadows
              flat
              dpr={[1, 1.75]}
              frameloop={visible ? 'always' : 'never'}
              camera={{ position: [0, 0, 10], fov: 35 }}
              gl={{ antialias: true }}
              eventSource={document.body}
              eventPrefix="client"
            >
              <color attach="background" args={['#fdfdfb']} />
              <Suspense fallback={null}>
                <Yearbook progressRef={progress} />
              </Suspense>
            </Canvas>
          )}
        </div>

        <div className="hero-copy wrap">
          <div className="hero-meta">
            <span className="code-chip">last day of the semester</span>
          </div>
          {ready && (
            <h1 className="display hero-title">
              <span className="hero-line">
                <SplitText text="Sign" tag="span" effect="rise" delay={70} textAlign="left" />{' '}
                <SplitText text="before" tag="span" className="italic" effect="flip" delay={60} textAlign="left" />
              </span>
              <SplitText text="you go." tag="span" className="hero-line" effect="rise" delay={70} textAlign="left" />
            </h1>
          )}
          <p className="hero-lede">
            Leave a note on the class wall: what you loved about your <b className="hl sky">classes</b>, about <b className="hl">this semester</b>, and about the people
            who got you through it.
          </p>
          <div className="hero-cta">
            <Magnet padding={70} magnetStrength={3}>
              <button className="btn" onClick={() => scrollToTarget('#wall-grid', { offset: -110 })} data-cursor="sign">
                <PenNib size={18} weight="bold" /> Sign the wall
              </button>
            </Magnet>
          </div>
        </div>

        <div className="hero-badge">
          <CircularText text="CLASS OF 2026 • SIGNED • SEALED • " size={150} fontSize={14} fontWeight={600} spinDuration={18} onHover="speedUp">
            <GraduationCap className="hero-badge-core" size={34} weight="light" />
          </CircularText>
        </div>

        <p className="hero-cap hero-cap-1 hand">↳ the cover creaks open…</p>
        <p className="hero-cap hero-cap-2 hand">↳ every page, somebody's handwriting</p>
        <p className="hero-cap hero-cap-3 display">
          Let's start <em>at the beginning.</em>
        </p>
        <div className="hero-white" />
      </div>
    </section>
  );
}
