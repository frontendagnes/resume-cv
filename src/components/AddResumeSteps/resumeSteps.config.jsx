import Step from "./Step";
import Step1 from "./Step1";
import Step2 from "./Step2";
import Step3 from "./Step3";
import StepClause from "./StepClause";
import StepGenericEntry from "./StepGenericEntry";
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
  // {
  //   id: 4,
  //   key: "education",
  //   label: "Edukacja",
  //   component: StepGenericEntry,
  //   getProps: (formHelper) => ({
  //     title: "Edukacja",
  //     labelPlaceholder: "Nazwa szkoły / uczelni",
  //     secondaryLabelPlaceholder: "Kierunek",
  //     icon: <SchoolIcon />,
  //     entries: formHelper.formData.education,
  //     onAdd: (newData) => {
  //       formHelper.setFormData((prev) => ({
  //         ...prev,
  //         education: newData,
  //       }));
  //     },
  //   }),
  //   canProceed: () => true,
  //   validate: null,
  // },
  // {
  //   id: 5,
  //   key: "experience",
  //   label: "Doświadczenie",
  //   component: StepGenericEntry,
  //   getProps: (formHelper) => ({
  //     title: "Doświadczenie",
  //     labelPlaceholder: "Firma",
  //     secondaryLabelPlaceholder: "Stanowisko",
  //     icon: <HomeWorkIcon />,
  //     entries: formHelper.formData.experience,
  //     onAdd: (newData) => {
  //       formHelper.setFormData((prev) => ({
  //         ...prev,
  //         experience: newData,
  //       }));
  //     },
  //   }),
  //   canProceed: () => true,
  //   validate: null,
  // },
  // {
  //   id: 6,
  //   key: "courses",
  //   label: "Kursy",
  //   component: StepGenericEntry,
  //   getProps: (formHelper) => ({
  //     title: "Kursy",
  //     labelPlaceholder: "Nazwa kursu",
  //     secondaryLabelPlaceholder: "Firma w której odbywał się kurs",
  //     icon: <PsychologyAltIcon />,
  //     entries: formHelper.formData.courses,
  //     onAdd: (newData) => {
  //       formHelper.setFormData((prev) => ({
  //         ...prev,
  //         courses: newData,
  //       }));
  //     },
  //   }),
  //   canProceed: () => true,
  //   validate: null,
  // },
  {
    id: 4,
    key: "education",
    label: "Edukacja",
    component: StepGenericEntry,
    getProps: (formHelper) => ({
      title: "Edukacja",
      labelPlaceholder: "Nazwa szkoły / uczelni",
      secondaryLabelPlaceholder: "Kierunek",
      primaryFieldName: "title", // Mapuje na 'school' (w SQL) - na froncie trzymasz jako title
      secondaryFieldName: "degree", // Mapuje na 'degree'
      icon: <SchoolIcon />,
      entries: formHelper.formData.education,
      onAdd: (newData) =>
        formHelper.setFormData((prev) => ({ ...prev, education: newData })),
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
      labelPlaceholder: "Firma",
      secondaryLabelPlaceholder: "Stanowisko",
      primaryFieldName: "title", // Mapuje na 'company'
      secondaryFieldName: "position", // Mapuje na 'position'
      icon: <HomeWorkIcon />,
      entries: formHelper.formData.experience,
      onAdd: (newData) =>
        formHelper.setFormData((prev) => ({ ...prev, experience: newData })),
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
      secondaryLabelPlaceholder: "Organizator / Miejsce",
      primaryFieldName: "title", // Mapuje na 'title'
      secondaryFieldName: "provider", // Mapuje na 'provider' (Twoja nowa kolumna!)
      icon: <PsychologyAltIcon />,
      entries: formHelper.formData.courses,
      onAdd: (newData) =>
        formHelper.setFormData((prev) => ({ ...prev, courses: newData })),
    }),
    canProceed: () => true,
    validate: null,
  },
  {
    id: 7,
    key: "clause",
    label: "Klauzula",
    component: StepClause, // Nowy komponent z TextArea
    getProps: (formHelper) => ({
      formData: formHelper.formData,
      handleChange: formHelper.handleChange,
    }),
    canProceed: () => true,
    validate: null,
  },
];
