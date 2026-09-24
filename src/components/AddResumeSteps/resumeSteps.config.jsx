import StepTitle from "./StepTitle";
import StepImage from "./StepImage";
import StepPersonalData from "./StepPersonalData";
import StepSkills from "./StepSkills";
import StepClause from "./StepClause";
import StepGenericEntry from "./StepGenericEntry";
import SchoolIcon from "@mui/icons-material/School";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import PsychologyAltIcon from "@mui/icons-material/PsychologyAlt";
//validates
import { validateStep0 } from "./validateSteps";
import { validatePersonalData } from "../PersonalData/validationPerson";

export const RESUME_STEPS = [
  {
    id: 0,
    key: "title",
    label: "Tytuł i stanowisko",
    component: StepTitle,
    getProps: (formHelper) => ({
      formData: formHelper.formData,
      errors: formHelper.errors,
      // onFormData: formHelper.setFormData,
      handleChange: formHelper.handleChange,
    }),
    canProceed: (formData) => {
      const errors = validateStep0(formData);
      return Object.keys(errors).length === 0;
    },
    validate: (formData) => validateStep0(formData), // ✅ dodaj walidację dla tego kroku
  },
  {
    id: 1,
    key: "photo",
    label: "Zdjęcie",
    component: StepImage,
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
    component: StepPersonalData,
    getProps: (formHelper) => ({
      formData: formHelper.formData,
      handleChange: formHelper.handleChangeTip,
      errors: formHelper.errors,
      isViewTips: formHelper.isViewTips,
      onIsViewTips: formHelper.setIsViewTips,
      onFormDataWithValidation: formHelper.setFormDataWithValidation,
      handleAutofill: formHelper.handleAutofill,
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
    label: "Umiejętności - Języki - Linki",
    component: StepSkills,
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
      secondaryLabelPlaceholder: "Kierunek",
      primaryFieldName: "title", // Mapuje na 'school' (w SQL) - na froncie trzymasz jako title
      secondaryFieldName: "degree", // Mapuje na 'degree'
      icon: <SchoolIcon />,
      formData: formHelper.formData,
      setFormData: formHelper.setFormData,
      entries: formHelper.formData.education || [], // Zabezpieczenie przed undefined
      onAdd: (newData) =>
        formHelper.setFormData((prev) => ({ ...prev, education: newData })),
      draftKey: "educationDraft",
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
      formData: formHelper.formData,
      setFormData: formHelper.setFormData,
      entries: formHelper.formData.experience || [], // Zabezpieczenie przed undefined
      onAdd: (newData) =>
        formHelper.setFormData((prev) => ({ ...prev, experience: newData })),
      draftKey: "experienceDraft",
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
      formData: formHelper.formData,
      setFormData: formHelper.setFormData,
      entries: formHelper.formData.courses || [], // Zabezpieczenie przed undefined
      onAdd: (newData) =>
        formHelper.setFormData((prev) => ({ ...prev, courses: newData })),
      draftKey: "coursesDraft",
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
