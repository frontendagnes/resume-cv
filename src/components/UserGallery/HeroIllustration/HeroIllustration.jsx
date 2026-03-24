import "./HeroIllustration.css";

// Komponent ilustracji unDraw (zmodyfikowany pod kolory projektu)
const HeroIllustration = () => (
  <svg
    className="illustration"
    width="100%" // Responsywna szerokość
    height="auto" // Automatyczna wysokość
    viewBox="0 0 754 551"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Tło monitora/ramki */}
    <path
      d="M685 451H69C50.2223 451 35 435.778 35 417V110C35 91.2223 50.2223 76 69 76H685C703.778 76 719 91.2223 719 110V417C719 435.778 703.778 451 685 451Z"
      fill="#F2F2F2" // Neutralne jasnoszare tło
    />
    {/* Góra ramki (header okna) */}
    <path
      d="M35 110C35 91.2223 50.2223 76 69 76H685C703.778 76 719 91.2223 719 110V140H35V110Z"
      fill="#E0E0E0" // Nieco ciemniejsze szare
    />
    {/* Małe kropki w headerze okna */}
    <circle cx="65" cy="108" r="8" fill="#BDBDBD" />
    <circle cx="95" cy="108" r="8" fill="#BDBDBD" />
    <circle cx="125" cy="108" r="8" fill="#BDBDBD" />
    {/* --- ELEMENTY KOLOROWE (Używają Twoich zmiennych) --- */}
    {/* Postać - ubranie */}
    <path
      d="M280 320C280 297.909 297.909 280 320 280H434C456.091 280 474 297.909 474 320V451H280V320Z"
      fill="var(--primary-light)" // Jasny liliowy
    />
    {/* Postać - głowa/włosy */}
    <circle cx="377" cy="220" r="50" fill="var(--primary-dark)" /> // Ciemny
    fiolet
    {/* Elementy akcentowe (np. strzałka/odświeżenie) */}
    <path
      d="M550 250C550 205.817 514.183 170 470 170C425.817 170 390 205.817 390 250H430C430 227.909 447.909 210 470 210C492.091 210 510 227.909 510 250H550Z"
      fill="var(--primary)" // Główny fiolet
    />
    <path
      d="M510 250L570 250L530 310L510 250Z"
      fill="var(--primary)" // Główny fiolet
    />
    {/* Dodatkowe elementy dekoracyjne (np. "zdjęcia" w tle) */}
    <rect
      x="580"
      y="180"
      width="100"
      height="100"
      rx="10"
      fill="var(--primary-light)"
      opacity="0.6"
    />
    <rect x="100" y="180" width="120" height="80" rx="10" fill="#E0E0E0" />
    <rect x="120" y="210" width="80" height="10" rx="5" fill="#BDBDBD" />
    {/* Podstawa monitora */}
    <path
      d="M300 451H454V480C454 496.569 440.569 510 424 510H330C313.431 510 300 496.569 300 480V451Z"
      fill="#E0E0E0"
    />
    <rect x="250" y="510" width="254" height="20" rx="10" fill="#BDBDBD" />
  </svg>
);

export default HeroIllustration;
