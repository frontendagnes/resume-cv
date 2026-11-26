// Lokalna ilustracja SVG w formie komponentu React, dopasowana kolorystycznie
// do marki Resume Creator (motyw CV / dokumentu online).
function ResumeIllustration() {
  return (
    <svg
      className="landingPage__aboutIllustration"
      viewBox="0 0 520 390"
      role="img"
      aria-label="Ilustracja tworzenia dokumentu CV"
    >
      <defs>
        <linearGradient id="resumePaper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f3e5f5" />
        </linearGradient>
      </defs>
      <circle cx="260" cy="190" r="160" fill="#f3e5f5" />
      <circle cx="390" cy="72" r="24" fill="#e1bee7" />
      <path
        d="M82 310c35-22 69-27 104-13M340 325c31-19 62-21 91-8"
        fill="none"
        stroke="#ba68c8"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect
        x="157"
        y="44"
        width="210"
        height="290"
        rx="15"
        fill="url(#resumePaper)"
        stroke="#7b1fa2"
        strokeWidth="4"
      />
      <path
        d="M319 44v55h48"
        fill="#e1bee7"
        stroke="#7b1fa2"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="218" cy="119" r="29" fill="#ce93d8" />
      <path d="M174 184c5-29 23-43 44-43s39 14 44 43" fill="#7b1fa2" />
      <rect x="279" y="101" width="60" height="9" rx="4.5" fill="#4a148c" />
      <rect x="279" y="120" width="45" height="7" rx="3.5" fill="#ba68c8" />
      <rect x="185" y="211" width="154" height="8" rx="4" fill="#ba68c8" />
      <rect x="185" y="230" width="132" height="7" rx="3.5" fill="#d7c3df" />
      <rect x="185" y="247" width="145" height="7" rx="3.5" fill="#d7c3df" />
      <rect x="185" y="276" width="65" height="18" rx="6" fill="#e1bee7" />
      <rect x="258" y="276" width="78" height="18" rx="6" fill="#e1bee7" />
      <path
        d="m93 119 12 12 24-28"
        fill="none"
        stroke="#388e3c"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m405 235 9 9 19-22"
        fill="none"
        stroke="#7b1fa2"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M111 244c-10-22-5-42 13-53 18 11 23 31 13 53z" fill="#ba68c8" />
      <path
        d="M124 247v-39"
        stroke="#4a148c"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default ResumeIllustration;