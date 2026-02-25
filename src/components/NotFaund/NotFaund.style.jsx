//mui styles
export const notFaundStyles = {
  position: "relative",
  minHeight: "100vh",
  backgroundColor: "var(--header-bg)",
  display: "flex",
  alignItems: "center",
  overflow: "hidden",
};
export const notFaundLogo = {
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
export const notFaundContainer = {
  textAlign: "center",
  py: 4,
  position: "relative",
};
export const notFaundImage = {
  fontSize: "110px",
  color: "var(--primary)",
  mb: 2,
};

export const notFoundSvgWrapper = {
  width: { xs: "280px", md: "450px" },
  margin: "0 auto",
  mb: 4,
  "& svg": {
    display: "block",
    width: "100%",
    height: "auto",
  },

  // 1. Animacja chmur (delikatne przesuwanie lewo-prawo)
  "& path[fill='#f0f0f0']": {
    animation: "cloudMove 6s ease-in-out infinite alternate",
  },

  // 2. Animacja "kwiatka" / rośliny w środku (pulsowanie lub lekkie bujanie)
  "& path[fill='var(--primary)'], & path[fill='var(--primary-hover)']": {
    transformOrigin: "bottom center",
    animation: "sway 3s ease-in-out infinite alternate",
  },

  // 3. Animacja kropek (śniegu/pyłku) - niech mrugają
  "& circle:not([fill='var(--primary)'])": {
    animation: "twinkle 2s ease-in-out infinite",
  },

  "@keyframes cloudMove": {
    from: { transform: "translateX(-15px)" },
    to: { transform: "translateX(15px)" },
  },

  "@keyframes sway": {
    from: { transform: "rotate(-2deg)" },
    to: { transform: "rotate(2deg)" },
  },

  "@keyframes twinkle": {
    "0%, 100%": { opacity: 0.4 },
    "50%": { opacity: 1 },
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
