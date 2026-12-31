import { useEffect, useRef, useState } from 'react';
import { NEW_YEAR } from '../newYear.js';
import { startCelebration } from '../celebration.js';

// Full-screen show. Closes by itself at the end, or on a click or key press.
export default function NewYearCelebration({ onClose }) {
  const canvasRef = useRef(null);
  const skipRef = useRef(null);
  const [burst, setBurst] = useState(false);

  useEffect(
    () =>
      startCelebration(canvasRef.current, {
        text: String(NEW_YEAR.year),
        onBurst: () => setBurst(true),
        onEnd: onClose,
      }),
    [onClose]
  );

  useEffect(() => {
    const previous = document.activeElement;
    skipRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (!e.repeat) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      // Leave focus alone if a shortcut (such as "/") has already moved it.
      if (document.activeElement === document.body) previous?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div
      className="ny-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Happy New Year ${NEW_YEAR.year}. ${NEW_YEAR.message}`}
      onClick={onClose}
    >
      <canvas ref={canvasRef} className="ny-canvas" aria-hidden="true" />
      <div className={`ny-message ${burst ? 'is-visible' : ''}`}>
        <p className="ny-title">Happy New Year</p>
        <p className="ny-text">{NEW_YEAR.message}</p>
        <p className="ny-from">KLS Gogte Institute of Technology</p>
      </div>
      <button ref={skipRef} type="button" className="ny-skip">
        Skip
      </button>
    </div>
  );
}
