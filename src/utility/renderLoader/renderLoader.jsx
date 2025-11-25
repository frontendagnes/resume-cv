import { CircularProgress } from "@mui/material";
/**
 * Zwraca gotowy komponent React, który wyświetla animację ładowania.
 * @returns {JSX.Element} Komponent ładowania.
 */
export const renderLoader = () => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      padding: "20px",
      alignItems: "center",
    }}
  >
    <CircularProgress color="success" />
    <span
      style={{
        marginLeft: "10px",
        letterSpacing: "3px",
      }}
    >
      Loading...
    </span>
  </div>
);
