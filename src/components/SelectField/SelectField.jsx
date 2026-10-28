import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from "@mui/material";
import { labelStyle, helperStyle, selectStyle } from "./muiStyle";

function SelectField({ options, label, name, value, onChange, error }) {
  // Wyciągamy błąd dla TEGO konkretnego pola
  const errorText = error;

  return (
    <FormControl fullWidth error={!!errorText}>
      <InputLabel id={`${name}-label`} sx={labelStyle}>
        {label}
      </InputLabel>

      <Select
        labelId={`${name}-label`}
        name={name}
        value={value}
        onChange={onChange}
        label={label}
        sx={selectStyle}
        MenuProps={{
          disablePortal: true,
        }}
      >
        <MenuItem value="">
          <em>{label}</em>
        </MenuItem>
        {options.map((opt) => (
          <MenuItem key={opt.value} value={opt.value} sx={{ zIndex: "999" }}>
            {opt.value || opt.label}
          </MenuItem>
        ))}
      </Select>

      {errorText && (
        <FormHelperText sx={helperStyle}>{errorText}</FormHelperText>
      )}
    </FormControl>
  );
}
export default SelectField;
