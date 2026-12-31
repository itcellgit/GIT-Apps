import { NEW_YEAR } from '../newYear.js';

export default function NewYearBanner({ onCelebrate }) {
  return (
    <aside className="ny-banner" aria-label="New Year greeting">
      <p className="ny-banner-title">
        <span aria-hidden="true">🎉 </span>Happy New Year {NEW_YEAR.year}
      </p>
      <p className="ny-banner-text">{NEW_YEAR.message}</p>
      <button type="button" className="ny-banner-btn" onClick={onCelebrate}>
        <span aria-hidden="true">🚀 </span>Launch celebration
      </button>
    </aside>
  );
}
