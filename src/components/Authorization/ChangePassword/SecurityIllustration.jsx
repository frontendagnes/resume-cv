import React from "react";

const SecurityIllustration = () => (
  <svg
    viewBox="0 0 1024 810"
    xmlns="http://www.w3.org/2000/svg"
    style={{
      width: "100%",
      height: "auto",
      maxWidth: "400px",
      display: "block",
      margin: "0 auto",
    }}
  >
    <style>
      {`
        @keyframes shieldTilt {
          0% { transform: rotate(0deg); }
          25% { transform: rotate(1deg); }
          75% { transform: rotate(-1deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes lockFloat {
          0% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
          100% { transform: translateY(0); }
        }
        @keyframes dataFlow {
          0% { transform: translateX(0); opacity: 0; }
          10% { opacity: 0.5; }
          90% { opacity: 0.5; }
          100% { transform: translateX(40px); opacity: 0; }
        }
        @keyframes bgPulse {
          0% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(1.03); }
          100% { opacity: 0.3; transform: scale(1); }
        }

        .animate-shield { animation: shieldTilt 6s ease-in-out infinite; transform-origin: center; }
        .animate-lock { animation: lockFloat 3s ease-in-out infinite; transform-origin: center; }
        .animate-data { animation: dataFlow 4s infinite linear; }
        .animate-bg { animation: bgPulse 5s ease-in-out infinite; transform-origin: center; }
      `}
    </style>

    {/* Tło - pulsujące koło */}
    <circle
      cx="512"
      cy="405"
      r="350"
      fill="var(--primary-light)"
      className="animate-bg"
    />

    {/* Główna grupa */}
    <g transform="translate(150, 100)">
      {/* Podstawa/Podłoga */}
      <ellipse cx="362" cy="580" rx="300" ry="20" fill="var(--border-light)" />

      {/* TARCZA - teraz z delikatnym przechyłem zamiast błysku */}
      <g className="animate-shield">
        <path
          d="M362 50 L100 150 V350 C100 500 362 600 362 600 C362 600 624 500 624 350 V150 L362 50 Z"
          fill="var(--primary)"
        />
        <path
          d="M362 50 V600 C362 600 624 500 624 350 V150 L362 50 Z"
          fill="var(--primary-dark)"
          opacity="0.2"
        />

        {/* Grupa Kłódki wewnątrz tarczy (pływa niezależnie) */}
        <g className="animate-lock">
          <rect
            x="302"
            y="280"
            width="120"
            height="100"
            rx="10"
            fill="var(--white)"
          />
          <path
            d="M322 280 V240 C322 200 342 180 362 180 C382 180 402 200 402 240 V280"
            stroke="var(--white)"
            strokeWidth="20"
            fill="none"
          />
          <circle cx="362" cy="330" r="15" fill="var(--primary)" />
        </g>
      </g>

      {/* Paski danych (pozostawione jako subtelny detal) */}
      <rect
        x="50"
        y="450"
        width="80"
        height="8"
        rx="4"
        fill="var(--primary-hover)"
        className="animate-data"
        opacity="0.4"
      />
      <rect
        x="580"
        y="220"
        width="100"
        height="8"
        rx="4"
        fill="var(--primary-hover)"
        className="animate-data"
        opacity="0.3"
        style={{ animationDelay: "1.5s" }}
      />
      <rect
        x="610"
        y="420"
        width="60"
        height="8"
        rx="4"
        fill="var(--primary-hover)"
        className="animate-data"
        opacity="0.4"
        style={{ animationDelay: "0.7s" }}
      />
    </g>

    {/* Akcent dekoracyjny - kółko w rogu */}
    <circle
      cx="850"
      cy="150"
      r="30"
      fill="var(--primary-hover)"
      opacity="0.2"
      className="animate-bg"
    />
  </svg>
);

export default SecurityIllustration;
