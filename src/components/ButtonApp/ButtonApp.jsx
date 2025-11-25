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
      className={className}
      sx={{ ...style }}
      {...rest}
    >
      {text}
    </Button>
  );
}

export default ButtonApp;
