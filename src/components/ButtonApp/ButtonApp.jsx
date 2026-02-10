import "./ButtonApp.css";
import { Button } from "@mui/material";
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
        ...style,
      }}
      {...rest}
    >
      {text}
    </Button>
  );
}

export default ButtonApp;
