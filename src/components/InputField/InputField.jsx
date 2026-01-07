import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
function InputField({
  name,
  value,
  onChange,
  label,
  icon,
  placeholder,
  error,
  type = "text",
  style,
  ...rest
}) {
  return (
    <TextField
      name={name}
      value={value}
      onChange={onChange}
      label={label}
      placeholder={placeholder}
      error={!!error}
      helperText={error || " "}
      type={type}
      InputProps={
        icon && {
          startAdornment: (
            <InputAdornment position="start">{icon}</InputAdornment>
          ),
        }
      }
      variant="outlined"
      fullWidth
      sx={{
         "& .MuiOutlinedInput-root": {
          backgroundColor: "var(--input-bg)", // Domyślne jasnofioletowe tło
          transition: "all 0.2s ease-in-out",

          "& fieldset": {
            borderColor: "var(--border-light)",
          },
          "&:hover fieldset": {
            borderColor: "var(--primary)",
          },
          "&.Mui-focused": {
            backgroundColor: "var(--white)", // Zmiana tła na białe po kliknięciu
          },
          "&.Mui-focused fieldset": {
            borderColor: "var(--primary)",
          },
        },
        "& .MuiInputLabel-root.Mui-focused": {
          color: "var(--primary)",
        },
        "& .MuiInputAdornment-root svg": {
          color: "var(--primary)",
        },
        ...style,
      }}
      {...rest}
    />
  );
}
export default InputField;
