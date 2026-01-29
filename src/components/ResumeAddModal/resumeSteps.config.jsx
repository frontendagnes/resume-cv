import Step from "../AddResumeSteps/Step";
import Step1 from "../AddResumeSteps/Step1";
import Step2 from "../AddResumeSteps/Step2";
import Step3 from "../AddResumeSteps/Step3";
import StepGenericEntry from "../AddResumeSteps/StepGenericEntry";
import SchoolIcon from "@mui/icons-material/School";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import PsychologyAltIcon from "@mui/icons-material/PsychologyAlt";
import { validatePersonalData } from "../PersonalData/validationPerson";

export const RESUME_STEPS = [
  {
    id: 0,
    key: "title",
    label: "Tytuł i stanowisko",
    component: Step,
    getProps: (formHelper) => ({
      formData: formHelper.formData,
      errors: formHelper.errors,
      // onFormData: formHelper.setFormData,
      handleChange: formHelper.handleChange,
    }),
    canProceed: () => true,
    validate: null,
  },
  {
    id: 1,
    key: "photo",
    label: "Zdjęcie",
    component: Step1,
    getProps: (formHelper) => ({
      formData: formHelper.formData,
      onSelectedImage: formHelper.setFormData,
    }),
    canProceed: () => true,
    validate: null, // opcjonalne, brak walidacji
  },
  {
    id: 2,
    key: "personal",
    label: "Dane osobowe",
    component: Step2,
    getProps: (formHelper) => ({
      formData: formHelper.formData,
      handleChange: formHelper.handleChangeTip,
      errors: formHelper.errors,
      isViewTips: formHelper.isViewTips,
      onIsViewTips: formHelper.setIsViewTips,
      onFormDataWithValidation: formHelper.setFormDataWithValidation,
    }),
    canProceed: (formData) => {
      const errors = validatePersonalData(formData);
      return !errors || Object.keys(errors).length === 0;
    },
    validate: (formData) => validatePersonalData(formData), // ✅ walidacja
  },
  {
    id: 3,
    key: "skills",
    label: "Umiejętności",
    component: Step3,
    getProps: (formHelper) => ({
      formData: formHelper.formData,
      onFormData: formHelper.setFormData,
    }),
    canProceed: () => true,
    validate: null,
  },
  {
    id: 4,
    key: "education",
    label: "Edukacja",
    component: StepGenericEntry,
    getProps: (formHelper) => ({
      title: "Edukacja",
      labelPlaceholder: "Nazwa szkoły / uczelni",
      icon: <SchoolIcon />,
      entries: formHelper.formData.education,
      onAdd: (newData) => {
        formHelper.setFormData((prev) => ({
          ...prev,
          education: newData,
        }));
      },
    }),
    canProceed: () => true,
    validate: null,
  },
  {
    id: 5,
    key: "experience",
    label: "Doświadczenie",
    component: StepGenericEntry,
    getProps: (formHelper) => ({
      title: "Doświadczenie",
      labelPlaceholder: "Firma i stanowisko",
      icon: <HomeWorkIcon />,
      entries: formHelper.formData.experience,
      onAdd: (newData) => {
        formHelper.setFormData((prev) => ({
          ...prev,
          experience: newData,
        }));
      },
    }),
    canProceed: () => true,
    validate: null,
  },
  {
    id: 6,
    key: "courses",
    label: "Kursy",
    component: StepGenericEntry,
    getProps: (formHelper) => ({
      title: "Kursy",
      labelPlaceholder: "Nazwa kursu",
      icon: <PsychologyAltIcon />,
      entries: formHelper.formData.courses,
      onAdd: (newData) => {
        formHelper.setFormData((prev) => ({
          ...prev,
          courses: newData,
        }));
      },
    }),
    canProceed: () => true,
    validate: null,
  },
];
