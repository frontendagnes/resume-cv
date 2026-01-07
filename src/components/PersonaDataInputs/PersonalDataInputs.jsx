import "./PersonalDataInputs.css";
// icons
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LocalPhoneIcon from "@mui/icons-material/LocalPhone";
import LocationCityIcon from "@mui/icons-material/LocationCity";
//components
import InputField from "../InputField/InputField";
function PersonalDataInputs({ formData, handleChange, errors }) {
  return (
    <>
      <InputField
        name="firstName"
        label="Imię"
        value={formData.firstName}
        onChange={handleChange}
        icon={<PersonIcon />}
        error={errors.firstName}
      />

      <InputField
        name="lastName"
        label="Nazwisko"
        value={formData.lastName}
        onChange={handleChange}
        icon={<PersonIcon />}
        error={errors.lastName}
      />

      <InputField
        name="email"
        label="Email"
        value={formData.email}
        onChange={handleChange}
        icon={<EmailIcon />}
        error={errors.email}
      />

      <InputField
        name="phone"
        label="Telefon"
        value={formData.phone}
        onChange={handleChange}
        icon={<LocalPhoneIcon />}
        error={errors.phone}
      />

      <InputField
        name="city"
        label="Miasto"
        value={formData.city}
        onChange={handleChange}
        icon={<LocationCityIcon />}
        error={errors.city}
      />
    </>
  );
}

export default PersonalDataInputs;
