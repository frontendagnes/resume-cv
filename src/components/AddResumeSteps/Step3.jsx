import "./Step.css";
import { ALERT_ERROR } from "../../state/actionTypes";
import { useStateValue } from "../../state/StateProvider";
//mui
import PsychologyIcon from "@mui/icons-material/Psychology";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";

//componets
import InputField from "../InputField/InputField";
import SkillsList from "./SkillsList";
import Tooltip from "../Tooltip/Tooltip"
function Step3({
  skills,
  onSkills,
  formData,
  onFormData,
  handleChange,
  errors,
}) {
  const [, dispatch] = useStateValue();
  const addSkill = () => {
    if (!formData.genericSkill) {
      dispatch({ type: ALERT_ERROR, item: "Nie wpisałeś umiejętności" });
      return;
    }
    onSkills((prev) => [...prev, formData.genericSkill]);
    onFormData({
      ...formData,
      genericSkill: "",
    });
  };
  return (
    <div className="step3">
      <div className="step3__input">
        <InputField
          name="genericSkill"
          label="Wpisz umiejętmość np. prawo jazdy"
          value={formData.genericSkill}
          onChange={handleChange}
          icon={<PsychologyIcon />}
          error={errors.genericSkill}
        />
        <Tooltip text="Dodaj umięjętność" left= "-10px">
          <IconButton onClick={addSkill}>
            <AddIcon color="success" />
          </IconButton>
        </Tooltip>
      </div>
      <SkillsList skills={skills} onSkills={onSkills} />
    </div>
  );
}

export default Step3;
