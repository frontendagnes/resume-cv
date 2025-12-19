import "./ButtonApp.css";
import { Button } from "@mui/material";
function ButtonApp({
  type = "button",
  text,
  color="secondary" ,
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
          backgroundColor: "var(--primary) !important",
          "&:hover": {
            backgroundColor: "var(--primary-hover) !important",
          },
        }),
        // Jeśli kolor to error (np. czerwony), MUI użyje swojego,
        // ale my dodamy mu nasz styl przycisku przez klasę .button-app-base
        ...style,
      }}
      {...rest}
    >
      {text}
    </Button>
  );
}

export default ButtonApp;
