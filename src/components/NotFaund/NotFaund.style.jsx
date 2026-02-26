//mui styles
export const notFoundStyles = {
  position: "relative",
  minHeight: "100vh",
  backgroundColor: "var(--header-bg)",
  display: "flex",
  alignItems: "center",
  overflow: "hidden",
};
export const notFoundLogo = {
  position: "absolute",
  top: "20px",
  left: "20px",
  width: "170px",
  zIndex: 10,
  transformOrigin: "top center",
  animation: "swing 4s ease-in-out infinite alternate",

  "@keyframes swing": {
    from: { transform: "rotate(-6deg)" },
    to: { transform: "rotate(6deg)" },
  },
};
export const notFoundContainer = {
  textAlign: "center",
  py: 4,
  position: "relative",
};
export const notFoundImage = {
  fontSize: "110px",
  color: "var(--primary)",
  mb: 2,
};

export const notFoundSvgWrapper = {
  width: "90%",
  maxWidth: {
    xs: "260px",
    sm: "340px",
    md: "450px",
  },
  margin: "0 auto",
  mb: 4,
  "& svg": {
    display: "block",
    width: "100%",
    height: "auto",
  },

  // 1. Animacja chmur (delikatne przesuwanie lewo-prawo)
  "& path[fill='#f0f0f0']": {
    fill: "var(--primary-light)",
    filter: "drop-shadow(0px 2px 4px var(--primary))",
    animation: "cloudMove 5s ease-in-out infinite alternate",
  },
  // 2. Animacja "kwiatka" / rośliny w środku (pulsowanie lub lekkie bujanie)
  "& path[fill='var(--primary)'], & path[fill='var(--primary-hover)']": {
    transformOrigin: "bottom center",
    animation: "sway 3s ease-in-out infinite alternate",
  },

  // 3. Animacja kropek (śniegu/pyłku) - niech mrugają
  "& circle:not([fill='var(--primary)'])": {
    fill: "var(--primary-dark)",
    animation: "twinkle 3s ease-in-out infinite",
  },
  // 4. GÓRY - Zmieniamy surowy szary na liliowy i jasny fiolet
  "& path[fill='#f2f2f2']": {
    fill: "var(--primary-light)", // Najjaśniejszy fiolet
    opacity: 0.8,
  },
  "& path[fill='#e4e4e4']": {
    fill: "var(--border-light)", // Delikatnie ciemniejszy odcień fioletu
  },
  // 5. LINIA PODŁOŻA (Zamiast #cacaca)
  "& path[fill='#cacaca']": {
    fill: "var(--border-light)",
  },
  "@keyframes cloudMove": {
    from: { transform: "translateX(-15px)" },
    to: { transform: "translateX(15px)" },
  },

  "@keyframes sway": {
    from: { transform: "rotate(-5deg)" },
    to: { transform: "rotate(5deg)" },
  },

  "@keyframes twinkle": {
    "0%, 100%": { opacity: 0.3 },
    "50%": { opacity: 0.7 },
  },
};
export const notFoundTypographyH4 = {
  color: "var(--text-main)",
  mt: 3,
  mb: 2,
  fontWeight: 700,
  fontSize: { xs: "1.5rem", md: "2.1rem" },
};
export const notFoundTypographyBody1 = {
  color: "var(--text-muted)",
  mb: 5,
  maxWidth: "550px",
  mx: "auto",
  fontSize: "1.1rem",
  lineHeight: 1.6,
};

export const notFoundButton = {
  padding: "14px 40px",
  fontSize: "1.1rem",
  "&:hover": {
    transform: "translateY(-3px)",
  },
};
