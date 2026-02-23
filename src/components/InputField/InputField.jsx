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
  noBorder = false,
  style,
  required,
  ...rest
}) {
  return (
    <TextField
      name={name}
      value={value}
      onChange={onChange}
      label={label}
      placeholder={placeholder || label}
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
      required={required}
      sx={{
        "& .MuiOutlinedInput-root": {
          backgroundColor: noBorder ? "transparent" : "var(--input-bg)",
          transition: "all 0.2s ease-in-out",
          "& fieldset": {
            borderColor: noBorder ? "transparent" : "var(--border-light)",
          },
          "&:hover fieldset": {
            borderColor: noBorder ? "transparent" : "var(--primary)",
          },
          "&.Mui-focused": {
            backgroundColor: noBorder ? "transparent" : "var(--white)",
          },
          "&.Mui-focused fieldset": {
            borderColor: noBorder ? "transparent" : "var(--primary)",
          },
        },
        "& .MuiInputLabel-root.Mui-focused": {
          color: "var(--primary)",
        },
        "& .MuiInputAdornment-root svg": {
          color: "var(--primary)",
        },
        "& .MuiInputLabel-root": {
          zIndex: 1, // 👈 Nad divem
          backgroundColor: "var(--white)", // 👈 Tło żeby zakrywał border
          padding: "0 4px",
          "&.Mui-focused": {
            color: "var(--primary)",
            zIndex: 1,
          },
        },
        "& .MuiFormHelperText-root": {
          position: "absolute",
          bottom: "-23px",
          left: "14px",
          whiteSpace: "nowrap",
          minHeight: "20px",
          margin: "4px 0 0 0",
        },
        "& .MuiFormLabel-asterisk": {
          color: "var(--error)", // lub "var(--primary)"
          fontWeight: "bold",
        },
        ...style,
      }}
      {...rest}
    />
  );
}

export default InputField;
