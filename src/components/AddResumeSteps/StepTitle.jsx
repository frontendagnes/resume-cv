//mui
import TitleIcon from "@mui/icons-material/Title";
import AdsClickIcon from "@mui/icons-material/AdsClick";
//components
import InputField from "../InputField/InputField";

function StepTitle({ formData, handleChange, errors }) {
  return (
    <div className="step">
      <div className="step__row">
        <InputField
          name="title"
          value={formData.title || ""}
          onChange={handleChange}
          label="Podaj tutuł pod jakim chcesz zapisać CV"
          icon={<TitleIcon />}
          error={errors.title}
          required={true}
        />
      </div>
      <div className="step__row">
        <InputField
          name="targetPosition"
          value={formData.targetPosition || ""}
          onChange={handleChange}
          label="Na jakie stanowsko się ubiegasz"
          icon={<AdsClickIcon />}
          error={errors.targetPosition}
        />
      </div>
    </div>
  );
}

export default StepTitle;
