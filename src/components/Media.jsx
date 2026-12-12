// ============================================================================
// APEX // Media helpers
// - <LazyVideo>: loads only near the viewport, pauses off-screen, falls back
//   to its poster on error, Save-Data or reduced-motion.
// - <SafeImage>: lazy image with a fallback node if the photo fails.
// - <MediaBackground>: full-bleed video/photo behind a section with a
//   theme-aware scrim so text stays readable in every theme.
// ============================================================================
import { useEffect, useRef, useState } from 'react';

const prefersStill = () => {
  try {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = navigator.connection && navigator.connection.saveData;
    return reduce || !!saveData;
  } catch {
    return false;
  }
};

export function LazyVideo({ src, poster, className = '', fallback = null }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  const [still] = useState(prefersStill);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
        const v = el.querySelector('video');
        if (!v) return;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { rootMargin: '300px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // When the source changes (e.g. machine switch), restart playback
  useEffect(() => {
    const v = ref.current?.querySelector('video');
    if (v && near) {
      v.load();
      v.play().catch(() => {});
    }
    setFailed(false);
  }, [src, near]);

  const showVideo = near && !failed && !still && src;

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      {poster && <SafeImage src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" fallback={fallback} />}
      {!poster && fallback}
      {showVideo && (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setFailed(true)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export function SafeImage({ src, alt, className = '', fallback = null, ...rest }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (failed || !src) return fallback;
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={className} onError={() => setFailed(true)} {...rest} />;
}

export function MediaBackground({ media, strength = 'strong' }) {
  if (!media) return null;
  const scrim =
    strength === 'light'
      ? 'bg-gradient-to-b from-bg/75 via-bg/60 to-bg/85'
      : 'bg-gradient-to-b from-bg/90 via-bg/80 to-bg/95';
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {media.video ? (
        <LazyVideo src={media.video.src} poster={media.image || media.video.poster} className="h-full w-full" />
      ) : (
        <SafeImage src={media.image} alt="" className="h-full w-full scale-105 object-cover" />
      )}
      <div className={`absolute inset-0 ${scrim}`} />
    </div>
  );
}
