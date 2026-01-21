import { useState } from "react";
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
import Tooltip from "../Tooltip/Tooltip";
function Step3({ formData, onFormData }) {
  const [genericSkill, setGenericSkill] = useState("");
  const [, dispatch] = useStateValue();

  const addSkill = () => {
    if (!genericSkill) {
      dispatch({ type: ALERT_ERROR, item: "Nie wpisałeś umiejętności" });
      return;
    }
    onFormData({
      ...formData,
      skillsAll: [...formData.skillsAll, genericSkill.trim()],
    });
    setGenericSkill("");
  };

  return (
    <div className="step3">
      <div className="step3__input">
        <InputField
          name="genericSkill"
          label="Wpisz umiejętmość np. prawo jazdy"
          value={genericSkill}
          onChange={(e) => setGenericSkill(e.target.value)}
          icon={<PsychologyIcon />}
        />
        <Tooltip text="Dodaj umięjętność" left="-10px">
          <IconButton onClick={addSkill}>
            <AddIcon color="success" />
          </IconButton>
        </Tooltip>
      </div>
      <SkillsList
        skills={formData.skillsAll}
        onSkills={(newSkillsArray) =>
          onFormData({
            ...formData,
            skillsAll: newSkillsArray,
          })
        }
      />
    </div>
  );
}

export default Step3;
