import { useEffect, useRef, useState } from 'react';

const TRANSPARENT_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
const LOAD_BUFFER = '1400px 0px';
const RECYCLE_BUFFER = '2200px 0px';
const loadCallbacks = new WeakMap();
const recycleCallbacks = new WeakMap();
let loadObserver;
let recycleObserver;

function getLoadObserver() {
  if (!loadObserver) {
    loadObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) loadCallbacks.get(entry.target)?.();
      });
    }, { rootMargin: LOAD_BUFFER });
  }
  return loadObserver;
}

function getRecycleObserver() {
  if (!recycleObserver) {
    recycleObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) recycleCallbacks.get(entry.target)?.();
      });
    }, { rootMargin: RECYCLE_BUFFER });
  }
  return recycleObserver;
}

export default function ViewportImage({ src, alt }) {
  const imageRef = useRef(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const image = imageRef.current;
    const observedFrame = image.parentElement;
    if (!('IntersectionObserver' in window)) {
      setNearViewport(true);
      return undefined;
    }

    let idleId = null;
    let timerId = null;
    const cancelRecycle = () => {
      if (idleId !== null) window.cancelIdleCallback(idleId);
      if (timerId !== null) window.clearTimeout(timerId);
      idleId = null;
      timerId = null;
    };
    const load = () => {
      cancelRecycle();
      setNearViewport(true);
    };
    const recycle = () => {
      if (idleId !== null || timerId !== null) return;
      const release = () => {
        idleId = null;
        timerId = null;
        setNearViewport(false);
      };
      if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(release, { timeout: 600 });
      else timerId = window.setTimeout(release, 150);
    };

    loadCallbacks.set(observedFrame, load);
    recycleCallbacks.set(observedFrame, recycle);
    getLoadObserver().observe(observedFrame);
    getRecycleObserver().observe(observedFrame);
    return () => {
      cancelRecycle();
      loadObserver?.unobserve(observedFrame);
      recycleObserver?.unobserve(observedFrame);
      loadCallbacks.delete(observedFrame);
      recycleCallbacks.delete(observedFrame);
    };
  }, []);

  return (
    <img
      ref={imageRef}
      src={nearViewport ? src : TRANSPARENT_PIXEL}
      alt={alt}
      decoding="async"
      data-viewport-active={nearViewport ? 'true' : 'false'}
    />
  );
}
