import React from "react";

const EmailIllustration = () => (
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
        @keyframes float {
          0% { transform: translate(450px, 350px); }
          50% { transform: translate(450px, 330px); }
          100% { transform: translate(450px, 350px); }
        }
        @keyframes paperSlide {
          0% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
          100% { transform: translateY(0); }
        }
        @keyframes pulse {
          0% { opacity: 0.3; }
          50% { opacity: 0.6; }
          100% { opacity: 0.3; }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-paper { animation: paperSlide 4s ease-in-out infinite; }
        .animate-pulse { animation: pulse 2s ease-in-out infinite; }
      `}
    </style>

    {/* Dekoracyjne koło w tle */}
    <circle
      cx="512"
      cy="405"
      r="350"
      fill="var(--primary-light)"
      opacity="0.3"
      className="animate-pulse"
    />

    <g transform="translate(150, 150)">
      {/* Grupa animowanej kartki papieru */}
      <g className="animate-paper">
        <rect
          x="100"
          y="50"
          width="400"
          height="200"
          rx="10"
          fill="var(--white)"
        />
        <rect
          x="150"
          y="100"
          width="300"
          height="15"
          rx="7"
          fill="var(--border-light)"
        />
        <rect
          x="150"
          y="140"
          width="200"
          height="15"
          rx="7"
          fill="var(--border-light)"
        />
      </g>

      {/* Podstawa koperty - przysłania dół kartki */}
      <rect
        x="50"
        y="150"
        width="500"
        height="320"
        rx="20"
        fill="var(--white)"
        stroke="var(--primary-light)"
        strokeWidth="2"
      />

      {/* Linie koperty */}
      <path
        d="M50 150 L300 320 L550 150"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M50 470 L250 300"
        stroke="var(--primary-light)"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M550 470 L350 300"
        stroke="var(--primary-light)"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* Obramowanie główne koperty */}
      <rect
        x="50"
        y="150"
        width="500"
        height="320"
        rx="20"
        fill="none"
        stroke="var(--primary-dark)"
        strokeWidth="4"
      />

      {/* Ikona @ - Animowana grupa */}
      <g className="animate-float">
        <circle cx="40" cy="40" r="60" fill="var(--primary)" />
        <text
          x="40"
          y="58"
          fontFamily="Arial"
          fontSize="50"
          fontWeight="bold"
          fill="var(--white)"
          textAnchor="middle"
        >
          @
        </text>
      </g>

      {/* Elementy dekoracyjne */}
      <circle
        cx="50"
        cy="50"
        r="15"
        fill="var(--primary-hover)"
        opacity="0.5"
        className="animate-pulse"
      />
      <circle
        cx="600"
        cy="100"
        r="10"
        fill="var(--primary-dark)"
        opacity="0.4"
      />
      <rect
        x="0"
        y="400"
        width="40"
        height="10"
        rx="5"
        fill="var(--primary-light)"
      />
    </g>
  </svg>
);

export default EmailIllustration;
