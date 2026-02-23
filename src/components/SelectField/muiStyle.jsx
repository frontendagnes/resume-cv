export const selectStyle = {
  height: "56px",
  borderRadius: "8px",
  backgroundColor: "var(--input-bg)",
  color: "var(--text-muted)",
  fontFamily: "inherit",
  fontSize: "1rem",
  // Usuwamy domyślną ramkę MUI
  "& .MuiOutlinedInput-notchedOutline": {
    border: "1px solid var(--primary-light)",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--primary)",
  },
  // Styl podczas focusu (Twoja klasa :focus)
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--primary)",
    borderWidth: "1px",
    boxShadow: "0 0 0 2px var(--shadow-sm)",
  },
  // Twoja własna strzałka SVG (background-image)
  "& .MuiSelect-icon": {
    display: "none", // ukrywamy standardową ikonę MUI
  },
  backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 10px center",
  backgroundSize: "1em",
};

export const labelStyle = {
  color: "var(--text-muted)", // Kolor domyślny
  "&.Mui-focused": {
    color: "var(--primary)", // Kolor po kliknięciu (Twoja zmienna zamiast niebieskiego)
  },
  "&.Mui-error": {
    color: "#d32f2f", // Kolor gdy jest błąd
  },
};

export const helperStyle = { marginLeft: "14px", color: "#d32f2f" };
