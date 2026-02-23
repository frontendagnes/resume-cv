import { Fragment } from "react";
import "./PersonalDataInputs.css";
//mui
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LocalPhoneIcon from "@mui/icons-material/LocalPhone";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import ClearIcon from "@mui/icons-material/Clear";
import IconButton from "@mui/material/IconButton";

// //components
import InputField from "../InputField/InputField";
function PersonalDataInputs({
  formData,
  handleChange,
  errors,
  isTips = false,
  tipsComponent = null,
  requierd
}) {
  // Konfiguracja pól
  const fields = [
    { name: "firstName", label: "Podaj imię", icon: <PersonIcon /> },
    { name: "lastName", label: "Podaj nazwisko", icon: <PersonIcon /> },
    { name: "email", label: "Podaj email", icon: <EmailIcon /> },
    { name: "phone", label: "Podaj numer telefonu", icon: <LocalPhoneIcon /> },
    {
      name: "city",
      label: "Podaj miejscowość",
      icon: <LocationCityIcon />,
    },
  ];

  return (
    <div className="personalDataInputs">
      {fields.map((field) => (
        <Fragment key={field.name}>
          <div
            className={`personalDataInputs__row ${
              errors[field.name] ? "error" : ""
            }`}
          >
            <InputField
              name={field.name}
              label={field.label}
              value={formData[field.name] || ""}
              onChange={handleChange}
              icon={field.icon}
              error={errors[field.name]}
              noBorder={true}
              required={requierd}
            />

            {formData[field.name] && (
              <IconButton
                className="personalDataInputs__clearBtn"
                size="small"
                onClick={() =>
                  handleChange({ target: { name: field.name, value: "" } })
                }
                sx={{
                  color: "var(--text-muted)",
                  borderColor: "transparent",
                  "&:hover": {
                    color: "var(--error)",
                    backgroundColor: "var(--error-bg)",
                  },
                }}
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            )}
          </div>
          {isTips && field.name === "firstName" && tipsComponent}
        </Fragment>
      ))}
    </div>
  );
}

export default PersonalDataInputs;
