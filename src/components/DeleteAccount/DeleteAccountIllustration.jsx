import React from "react";

const DeleteAccountIllustration = () => (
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
        @keyframes fadeOutUp {
          0% { transform: translateY(0) scale(1); opacity: 0.8; }
          100% { transform: translateY(-100px) scale(0.5); opacity: 0; }
        }
        @keyframes warningPulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-disappear { animation: fadeOutUp 3s infinite linear; }
        .animate-warning { animation: warningPulse 2s infinite ease-in-out; transform-origin: center; }
        .animate-bg-error { animation: bgPulse 6s infinite; transform-origin: center; }
      `}
    </style>

    {/* Tło - pulsujące koło w kolorze błędu */}
    <circle
      cx="512"
      cy="405"
      r="350"
      fill="var(--error)"
      opacity="0.05"
      className="animate-bg-error"
    />

    <g transform="translate(150, 150)">
      {/* Kosz / Kontener na dane */}
      <path
        d="M100 200 L130 500 C130 520 150 540 170 540 L430 540 C450 540 470 520 470 500 L500 200"
        fill="var(--border-light)"
      />
      <rect
        x="80"
        y="170"
        width="440"
        height="40"
        rx="20"
        fill="var(--primary-dark)"
        opacity="0.8"
      />

      {/* Animowane "znikające" dane */}
      <g className="animate-disappear" style={{ animationDelay: "0s" }}>
        <rect
          x="200"
          y="100"
          width="60"
          height="80"
          rx="5"
          fill="var(--primary-light)"
          stroke="var(--primary)"
          strokeWidth="2"
        />
      </g>
      <g className="animate-disappear" style={{ animationDelay: "1s" }}>
        <rect
          x="300"
          y="50"
          width="50"
          height="70"
          rx="5"
          fill="var(--white)"
          stroke="var(--error)"
          strokeWidth="2"
          opacity="0.6"
        />
      </g>
      <g className="animate-disappear" style={{ animationDelay: "2s" }}>
        <circle
          cx="380"
          cy="120"
          r="20"
          fill="var(--primary-hover)"
          opacity="0.4"
        />
      </g>

      {/* Ikona ostrzeżenia na koszu */}
      <g className="animate-warning" transform="translate(290, 320)">
        <path d="M0 100 L50 0 L100 100 Z" fill="var(--error)" />
        <text
          x="50"
          y="85"
          fill="white"
          fontSize="60"
          fontWeight="bold"
          textAnchor="middle"
        >
          !
        </text>
      </g>

      {/* Postać lub element ludzki (uproszczony styl unDraw) */}
      <circle cx="600" cy="400" r="40" fill="var(--primary-light)" />
      <path d="M550 540 Q600 450 650 540" fill="var(--primary)" opacity="0.6" />
    </g>
  </svg>
);

export default DeleteAccountIllustration;
