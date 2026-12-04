import { useEffect, useRef, useState } from 'react';

const TRANSPARENT_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
const VIEWPORT_BUFFER = '900px 0px';
const observerCallbacks = new WeakMap();
let sharedObserver;

function getObserver() {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => observerCallbacks.get(entry.target)?.(entry.isIntersecting));
    }, { rootMargin: VIEWPORT_BUFFER });
  }
  return sharedObserver;
}

export default function ViewportImage({ src, alt }) {
  const imageRef = useRef(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const image = imageRef.current;
    if (!('IntersectionObserver' in window)) {
      setNearViewport(true);
      return undefined;
    }
    observerCallbacks.set(image, setNearViewport);
    getObserver().observe(image);
    return () => {
      sharedObserver?.unobserve(image);
      observerCallbacks.delete(image);
    };
  }, []);

  return (
    <img
      ref={imageRef}
      src={nearViewport ? src : TRANSPARENT_PIXEL}
      alt={alt}
      loading="lazy"
      decoding="async"
      data-viewport-active={nearViewport ? 'true' : 'false'}
    />
  );
}
