import React from "react";

const GalleryIllustration = () => (
  <svg
    viewBox="0 0 1024 810"
    xmlns="http://www.w3.org/2000/svg"
    style={{
      width: "100%",
      height: "auto",
      maxWidth: "420px",
      display: "block",
      margin: "0 auto",
    }}
  >
    <style>
      {`
        @keyframes floatFrame {
          0% { transform: translate(0, 0); }
          50% { transform: translate(0, -15px); }
          100% { transform: translate(0, 0); }
        }
        @keyframes lensRotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes flashPulse {
          0% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
          100% { opacity: 0.3; transform: scale(1); }
        }
        @keyframes bgPulse {
          0% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.02); }
          100% { opacity: 0.3; transform: scale(1); }
        }

        .animate-frame { animation: floatFrame 4s ease-in-out infinite; transform-origin: center; }
        .animate-lens { animation: lensRotate 8s linear infinite; transform-origin: 362px 330px; } /* Środek obiektywu */
        .animate-flash { animation: flashPulse 2s ease-in-out infinite; transform-origin: 520px 180px; }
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

    {/* Grupa Główna */}
    <g transform="translate(150, 100)">
      {/* Podstawa/Podłoga */}
      <ellipse cx="362" cy="580" rx="300" ry="20" fill="var(--border-light)" />

      {/* Ramki ze zdjęciami w tle (Animowane) */}
      <g className="animate-frame" style={{ animationDelay: "0.5s" }}>
        <rect
          x="500"
          y="50"
          width="180"
          height="220"
          rx="10"
          fill="var(--white)"
          stroke="var(--border-light)"
          strokeWidth="2"
        />
        <rect
          x="520"
          y="70"
          width="140"
          height="140"
          rx="5"
          fill="var(--primary-light)"
          opacity="0.6"
        />
        <rect
          x="520"
          y="220"
          width="100"
          height="10"
          rx="5"
          fill="var(--text-muted)"
          opacity="0.3"
        />
      </g>

      <g className="animate-frame">
        <rect
          x="400"
          y="150"
          width="200"
          height="160"
          rx="10"
          fill="var(--white)"
          stroke="var(--primary-light)"
          strokeWidth="2"
        />
        <rect
          x="420"
          y="170"
          width="160"
          height="100"
          rx="5"
          fill="var(--primary)"
          opacity="0.2"
        />
        <rect
          x="420"
          y="280"
          width="120"
          height="10"
          rx="5"
          fill="var(--primary-dark)"
          opacity="0.2"
        />
      </g>

      {/* Aparat Fotograficzny (Główny element) */}
      <g transform="translate(50, 200)">
        {/* Korpus aparatu */}
        <rect
          x="0"
          y="50"
          width="450"
          height="280"
          rx="20"
          fill="var(--primary)"
        />
        <rect
          x="0"
          y="50"
          width="450"
          height="80"
          rx="20"
          fill="var(--primary-dark)"
          opacity="0.3"
        />
        {/* Wizjer i górne elementy */}
        <rect
          x="50"
          y="0"
          width="100"
          height="50"
          rx="10"
          fill="var(--primary-dark)"
        />
        <rect
          x="300"
          y="10"
          width="80"
          height="40"
          rx="10"
          fill="var(--border-light)"
        />
        <circle
          cx="340"
          cy="30"
          r="10"
          fill="var(--text-muted)"
          opacity="0.5"
        />
        {/* Lampa błyskowa / Dioda (Animowana) */}
        <circle
          cx="520"
          cy="180"
          r="20"
          fill="var(--primary-hover)"
          className="animate-flash"
        />
        <circle cx="520" cy="180" r="10" fill="var(--white)" opacity="0.8" />
        {/* Obiektyw (Z zewnątrz do wewnątrz) */}
        <circle cx="225" cy="190" r="120" fill="var(--white)" />
        <circle cx="225" cy="190" r="100" fill="var(--border-light)" />
        {/* Pierścień obiektywu (Animowany obrót) */}
        <g className="animate-lens">
          <circle
            cx="362"
            cy="330"
            r="85"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="8"
            strokeDasharray="30 15"
            transform="translate(-137, -140)"
          />
        </g>
        {/* Środek obiektywu */}
        <circle cx="225" cy="190" r="70" fill="var(--primary-dark)" />
        <circle cx="225" cy="190" r="50" fill="#1a1a1a" />{" "}
        {/* Bardzo ciemny, prawie czarny dla głębi soczewki */}
        {/* Odblask na soczewce */}
        <circle cx="200" cy="165" r="15" fill="var(--white)" opacity="0.3" />
        <circle cx="240" cy="210" r="8" fill="var(--white)" opacity="0.2" />
        {/* Spust migawki */}
        <rect
          x="380"
          y="30"
          width="50"
          height="30"
          rx="5"
          fill="var(--error)"
          opacity="0.8"
        />
      </g>

      {/* Paski dekoracyjne unDraw */}
      <rect
        x="650"
        y="400"
        width="80"
        height="10"
        rx="5"
        fill="var(--primary-hover)"
        opacity="0.4"
      />
      <rect
        x="700"
        y="450"
        width="40"
        height="10"
        rx="5"
        fill="var(--primary-light)"
        opacity="0.6"
      />
    </g>
  </svg>
);

export default GalleryIllustration;
