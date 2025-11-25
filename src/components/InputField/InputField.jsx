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
      sx={{ ...style }}
      {...rest}
    />
  );
}
export default InputField;
