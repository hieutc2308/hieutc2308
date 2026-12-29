// Decorative artwork from the reviewed Saved Places 29 canvas.
export function Peaks() {
  return (
    <svg aria-hidden="true" viewBox="0 0 980 170" preserveAspectRatio="xMidYMax slice">
      <defs><linearGradient id="fog" x1="0" x2="0" y1="0" y2="1"><stop stopColor="currentColor" stopOpacity=".38"/><stop offset="1" stopColor="currentColor" stopOpacity=".03"/></linearGradient><path id="pine" d="M0 0l-5 18h2l-5 13h3l-6 13h10v7h2v-7h10L5 31h3L3 18h2Z"/></defs>
      <circle cx="574" cy="70" r="23" fill="currentColor" opacity=".65"/>
      <path d="M0 98 200 70 270 85 405 28 444 48 470 40 581 87 698 24 790 71 850 48 980 86V170H0Z" fill="url(#fog)"/>
      <path d="M0 125Q165 45 346 96T607 77T870 89L980 44V170H0Z" fill="url(#fog)"/>
      <path d="M0 128Q240 75 387 113T644 98T980 109V170H0Z" fill="currentColor" opacity=".23"/>
      <path d="M280 170Q380 126 512 130T728 128L980 96V170Z" fill="var(--background)" opacity=".64"/>
      <path d="M506 139h82m-51 7h96m-140 9h86M472 134h48" stroke="currentColor" opacity=".4"/>
      <g fill="var(--background)" opacity=".86"><use href="#pine" transform="translate(245 117.2) scale(0.8)"/>
      <use href="#pine" transform="translate(340 127.4) scale(0.6)"/>
      <use href="#pine" transform="translate(381 78.95) scale(1.55)"/>
      <use href="#pine" transform="translate(360 109.04) scale(0.96)"/>
      <use href="#pine" transform="translate(412 107) scale(1)"/>
      <use href="#pine" transform="translate(433 131.48) scale(0.52)"/>
      <use href="#pine" transform="translate(301 122.3) scale(0.7)"/>
      <use href="#pine" transform="translate(695 86.6) scale(1.4)"/>
      <use href="#pine" transform="translate(723 58.55) scale(1.95)"/>
      <use href="#pine" transform="translate(752 96.8) scale(1.2)"/>
      <use href="#pine" transform="translate(773 50.9) scale(2.1)"/>
      <use href="#pine" transform="translate(801 86.6) scale(1.4)"/>
      <use href="#pine" transform="translate(665 117.2) scale(0.8)"/>
      <use href="#pine" transform="translate(645 132.5) scale(0.5)"/>
      <use href="#pine" transform="translate(858 30.5) scale(2.5)"/><path d="M0 170V90Q170 80 355 136T680 145T980 80V170Z"/></g>
    </svg>
  );
}
export function Streets() {
  return (
    <>
      <defs><pattern id="streets" patternUnits="userSpaceOnUse" width="70" height="52" patternTransform="rotate(-27)"><path d="M0 0H70V52H0Z M0 23H46V0 M14 23V52" fill="none" stroke="var(--border-strong)" strokeWidth="1.4"/></pattern></defs>
      <rect width="480" height="380" fill="url(#streets)"/>
      <path d="M-20 8Q120 152 320 108T490 230 M85 -20Q150 140 22 428 M260 -40Q360 80 165 200T400 400 M-10 292Q132 374 240 270T490 288" fill="none" stroke="var(--border-strong)" strokeWidth="8"/>
      <path d="M-5 120Q62 97 118 146T210 161Q321 125 358 162T483 178L488 210Q426 228 371 196T268 218T130 194T-5 151Z" fill="var(--tint)" stroke="var(--line)"/>
    </>
  );
}
