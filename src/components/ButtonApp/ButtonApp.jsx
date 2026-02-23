import { Button } from "@mui/material";

export const buttonAppBase = {
  /* Tylko kształt i typografia */
  padding: "10px 25px",
  borderRadius: "8px",
  fontWeight: "600",
  textTransform: "none",
  transition: "all 0.3s ease",
  boxShadow: "var(--shadow-sm)",
  "&:hover": {
    filter: "brightness(0.9)",
    transform: "translateY(-2px)",
    boxShadow: "0 5px 15px rgba(123, 31, 162, 0.2)",
  },
};
function ButtonApp({
  type = "button",
  text,
  color = "secondary",
  className,
  style,
  ...rest
}) {
  return (
    <Button
      type={type}
      variant="contained"
      color={color}
      className={`button-app-base ${className}`}
      sx={{
        // Jeśli kolor to primary, użyj naszych zmiennych fioletu
        ...(color === "primary" && {
          backgroundColor: "var(--primary)",
          "&:hover": {
            backgroundColor: "var(--primary-hover)",
          },
        }),
        ...buttonAppBase,
        ...style,
      }}
      {...rest}
    >
      {text}
    </Button>
  );
}

export default ButtonApp;
