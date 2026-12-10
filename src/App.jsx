import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Preloader from './components/Preloader';
import Nav from './components/Nav';
import PageIndicator from './components/PageIndicator';
import InkCursor from './components/InkCursor';
import Hero from './components/Hero';
import Chapters from './components/Chapters';
import LovedSem from './components/LovedSem';
import SignatureWall from './components/SignatureWall';
import Outro from './components/Outro';
import ClickSpark from './components/reactbits/ClickSpark';
import { SparkContext } from './context/SparkContext';
import useMessages from './hooks/useMessages';
import useLenis from './hooks/useLenis';
import { ScrollTrigger } from './lib/gsap';
import './components/Wall.css';

export default function App() {
  const [ready, setReady] = useState(false);
  const sparkRef = useRef(null);
  const { messages, addMessage, removeMessage, canRemove, status } = useMessages();
  useLenis();

  const spark = useCallback((x, y) => sparkRef.current?.spark(x, y), []);
  const sparkApi = useMemo(() => ({ spark }), [spark]);

  // Recalculate scroll positions once the preloader is gone and fonts have settled.
  useEffect(() => {
    if (!ready) return undefined;
    const id = setTimeout(() => ScrollTrigger.refresh(), 200);
    return () => clearTimeout(id);
  }, [ready]);

  // Masonry, fonts and new signatures change the page height: keep triggers in sync.
  useEffect(() => {
    let t;
    let last = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - last) < 2) return;
      last = h;
      clearTimeout(t);
      t = setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  return (
    <SparkContext.Provider value={sparkApi}>
      <ClickSpark ref={sparkRef} sparkColor={['#111111', '#f39a1e', '#3d9fd6', '#e5636b', '#4fa46f']} sparkSize={12} sparkRadius={26} sparkCount={9} duration={520} shape="line" style={{ height: 'auto' }}>
        {!ready && <Preloader onDone={() => setReady(true)} />}
        <div className="grain" aria-hidden="true" />
        <InkCursor />
        <Nav ready={ready} />
        <PageIndicator ready={ready} />
        <main>
          <Hero ready={ready} />
          <Chapters />
          <LovedSem messages={messages} />
          <SignatureWall messages={messages} addMessage={addMessage} removeMessage={removeMessage} canRemove={canRemove} status={status} />
          <Outro messages={messages} />
        </main>
      </ClickSpark>
    </SparkContext.Provider>
  );
}
