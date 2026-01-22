// components/AddResumeSteps/StepRenderer.jsx
import Step1 from "../AddResumeSteps/Step1";
import Step2 from "../AddResumeSteps/Step2";
import Step3 from "../AddResumeSteps/Step3";
import StepGenericEntry from "../AddResumeSteps/StepGenericEntry";

import SchoolIcon from "@mui/icons-material/School";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import PsychologyAltIcon from "@mui/icons-material/PsychologyAlt";

function StepRenderer({ stepKey, formHelper }) {
  const {
    formData,
    handleChangeTip,
    errors,
    setFormData,
    setFormDataWithValidation,
    isViewTips,
    setIsViewTips,
  } = formHelper;

  switch (stepKey) {
    case "photo":
      return <Step1 formData={formData} onSelectedImage={setFormData} />;

    case "personal":
      return (
        <Step2
          formData={formData}
          handleChange={handleChangeTip}
          errors={errors}
          isViewTips={isViewTips}
          onIsViewTips={setIsViewTips}
          onFormDataWithValidation={setFormDataWithValidation}
        />
      );

    case "skills":
      return <Step3 formData={formData} onFormData={setFormData} />;

    case "education":
      return (
        <StepGenericEntry
          title="Edukacja"
          labelPlaceholder="Nazwa szkoły / uczelni"
          entries={formData.education}
          onAdd={(data) => setFormData({ ...formData, education: data })}
          icon={<SchoolIcon />}
        />
      );

    case "experience":
      return (
        <StepGenericEntry
          title="Doświadczenie"
          labelPlaceholder="Firma i stanowisko"
          entries={formData.experience}
          onAdd={(data) => setFormData({ ...formData, experience: data })}
          icon={<HomeWorkIcon />}
        />
      );

    case "courses":
      return (
        <StepGenericEntry
          title="Kursy"
          labelPlaceholder="Nazwa kursu"
          entries={formData.courses}
          onAdd={(data) => setFormData({ ...formData, courses: data })}
          icon={<PsychologyAltIcon />}
        />
      );

    default:
      return null;
  }
}

export default StepRenderer;
