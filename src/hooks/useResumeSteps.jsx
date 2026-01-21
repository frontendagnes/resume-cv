// hooks/useResumeSteps.js
//mui
import SchoolIcon from "@mui/icons-material/School";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import PsychologyAltIcon from "@mui/icons-material/PsychologyAlt";
//components
import Step1 from "../components/AddResumeSteps/Step1";
import Step2 from "../components/AddResumeSteps/Step2";
import Step3 from "../components/AddResumeSteps/Step3";
import Step4 from "../components/AddResumeSteps/Step4";
import StepGenericEntry from "../components/AddResumeSteps/StepGenericEntry";
export const useResumeSteps = (props) => {
  const {
    formData,
    handleChangeTip,
    errors,
    isViewTips,
    setIsViewTips,
    setFormData,
    setFormDataWithValidation,
  } = props;

  const steps = [
    {
      id: 1,
      label: "Zdjęcie",
      component: <Step1 formData={formData} onSelectedImage={setFormData} />,
    },
    {
      id: 2,
      label: "Dane osobowe",
      component: (
        <Step2
          formData={formData}
          handleChange={handleChangeTip}
          errors={errors}
          isViewTips={isViewTips}
          onFormDataWithValidation={setFormDataWithValidation}
          onIsViewTips={setIsViewTips}
        />
      ),
    },
    {
      id: 3,
      label: "Umiejętności",
      component: <Step3 formData={formData} onFormData={setFormData} />,
    },
    {
      id: 4,
      label: "Edukacja",
      component: (
        <StepGenericEntry
          title="Edukacja"
          labelPlaceholder="Nazwa szkoły / uczelni"
          entries={formData.education}
          onAdd={(newData) => setFormData({ ...formData, education: newData })}
          icon={<SchoolIcon />}
        />
      ),
    },
    {
      id: 5,
      label: "Doświadczenie",
      component: (
        <StepGenericEntry
          title="Doświadczenie"
          labelPlaceholder="Nazwa firmy i stanowisko"
          entries={formData.experience}
          onAdd={(newData) => setFormData({ ...formData, experience: newData })}
          icon={<HomeWorkIcon />}
        />
      ),
    },
    {
      id: 6,
      label: "Kursy",
      component: (
        <StepGenericEntry
          title="Kursy"
          labelPlaceholder="Nazwa firmy i stanowisko"
          entries={formData.courses}
          onAdd={(newData) => setFormData({ ...formData, courses: newData })}
          icon={<PsychologyAltIcon />}
        />
      ),
    },
  ];

  return steps;
};
