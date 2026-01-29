import { useState, useCallback } from "react";
import { useAntySpam } from "./useAntySpam";

/**
 * hook do formularzy
 * @param {object} initialValues - początkowe wartości formularza
 * @param {function} validateFunction - funkcja walidacyjna (np. validatePersonalData)
 */
const useForm = (initialValues, validateFunction) => {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isViewTips, setIsViewTips] = useState(false);

  const { testValue, setTestValue, antySpamError, validateAntySpam } =
    useAntySpam();

  // reset formularza
  const resetForm = useCallback(() => {
    setFormData(initialValues);
    setErrors({});
    setMessage("");
  }, [initialValues]);

  // 🔹 Live validation – onChange
  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setMessage("");
  //   setFormData((prev) => {
  //     const nextData = { ...prev, [name]: value };

  //     setErrors((prevErrors) => {
  //       const allErrors = validateFunction(nextData) || {};
  //       const nextErrors = { ...prevErrors };

  //       if (allErrors[name]) {
  //         nextErrors[name] = allErrors[name];
  //       } else {
  //         delete nextErrors[name]; // usuń błąd jeśli pole poprawne
  //       }

  //       return nextErrors;
  //     });

  //     return nextData;
  //   });
  // };
const handleChange = (e) => {
  const { name, value } = e.target;
  setMessage("");

  // najpierw aktualizujemy dane
  setFormData((prev) => {
    const nextData = { ...prev, [name]: value };

    // Walidację odpalamy osobną funkcją po aktualizacji stanu danych
    if (validateFunction) {
      const allErrors = validateFunction(nextData) || {};
      setErrors((prevErrors) => {
        const nextErrors = { ...prevErrors };
        if (allErrors[name]) {
          nextErrors[name] = allErrors[name];
        } else {
          delete nextErrors[name];
        }
        return nextErrors;
      });
    }

    return nextData;
  });
};
  // 🔹 Live validation z tipsami
  const handleChangeTip = (e) => {
    const { name, value } = e.target;
    setMessage("");

    setFormData((prev) => {
      const nextData = { ...prev, [name]: value };

      // Tipsy dla imienia / nazwiska
      if (
        value.trim() !== "" &&
        (name === "firstName" || name === "lastName")
      ) {
        setIsViewTips(true);
      } else {
        setIsViewTips(false);
      }

      setErrors((prevErrors) => {
        const allErrors = validateFunction(nextData) || {};
        const nextErrors = { ...prevErrors };

        if (allErrors[name]) {
          nextErrors[name] = allErrors[name];
        } else {
          delete nextErrors[name];
        }

        return nextErrors;
      });

      return nextData;
    });
  };

  // 🔹 Submit validation
  const validateForm = () => {
    if (!validateAntySpam()) return false;

    const validationErrors = validateFunction(formData) || {};
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  // ustaw dane + walidacja wszystkich pól
  // const setFormDataWithValidation = (newData) => {
  //   setFormData(newData);
  //   const validationErrors = validateFunction(newData) || {};
  //   setErrors(validationErrors);
  // };
  const setFormDataWithValidation = (newData) => {
    setFormData((prev) => {
      const updatedData = { ...prev, ...newData };

      // Walidacja na pełnym, złączonym obiekcie
      const validationErrors = validateFunction(updatedData) || {};
      setErrors(validationErrors);

      return updatedData;
    });
  };

  const setServerMessage = (msg) => setMessage(msg);

  return {
    formData,
    setFormData,
    errors,
    setErrors,
    message,
    setServerMessage,
    handleChange,
    handleChangeTip,
    validateForm,
    resetForm,
    setFormDataWithValidation,
    isViewTips,
    setIsViewTips,
    // anty-spam
    testValue,
    setTestValue,
    antySpamError,
  };
};

export default useForm;

// import { useState, useCallback } from "react";
// import { useAntySpam } from "./useAntySpam"; // Upewnij się, że ścieżka jest poprawna

// /**
//  * Niestandardowy hook do obsługi stanu, błędów i walidacji formularzy.
//  * @param {object} initialValues - Początkowe wartości pól formularza.
//  * @param {function} validateFunction - Funkcja walidująca (np. validateLogin).
//  */
// const useForm = (initialValues, validateFunction) => {
//   const [formData, setFormData] = useState(initialValues);
//   const [errors, setErrors] = useState({});
//   const [message, setMessage] = useState("");
//   const [isViewTips, setIsViewTips] = useState(false);
//   // Anty-spam logic
//   const { testValue, setTestValue, antySpamError, validateAntySpam } =
//     useAntySpam();

//   const resetForm = useCallback(() => {
//     setFormData(initialValues);
//     setErrors({});
//     setMessage("");
//   }, [initialValues]); // initialValues jako zależność

//   // 1. Obsługa Zmian w Polach
// const handleChange = (e) => {
//   const { name, value } = e.target;

//   setFormData((prev) => ({ ...prev, [name]: value }));

//   setErrors((prev) => {
//     // Walidacja całego formularza z aktualną wartością
//     const newErrors = validateFunction({ ...formData, [name]: value });

//     return {
//       ...prev,
//       [name]: newErrors?.[name] || "",
//     };
//   });
// };
// const handleChange = (e) => {
//   const { name, value } = e.target;

//   setFormData((prev) => {
//     const nextData = { ...prev, [name]: value };

//     setErrors((prevErrors) => {
//       const validationErrors = validateFunction(nextData) || {};
//       const nextErrors = { ...prevErrors };

//       if (validationErrors[name]) {
//         nextErrors[name] = validationErrors[name];
//       } else {
//         delete nextErrors[name]; // 🔥 KLUCZ
//       }

//       return nextErrors;
//     });

//     return nextData;
//   });
// };
// const handleChangeTip = (e) => {
//   const { name, value } = e.target;
//   setMessage("");

//   setFormData((prev) => {
//     const nextData = { ...prev, [name]: value };

//     if (value.trim() !== "" && (name === "firstName" || name === "lastName")) {
//       setIsViewTips(true);
//     } else {
//       setIsViewTips(false);
//     }

//     setErrors((prevErrors) => {
//       const validationErrors = validateFunction(nextData) || {};
//       const nextErrors = { ...prevErrors };

//       if (validationErrors[name]) {
//         nextErrors[name] = validationErrors[name];
//       } else {
//         delete nextErrors[name];
//       }

//       return nextErrors;
//     });

//     return nextData;
//   });
// };

//   // const handleChangeTip = (e) => {
//   //   const { name, value } = e.target;
//   //   const newValue = e.target.value;
//   //   setMessage("");
//   //   setFormData((prev) => ({ ...prev, [name]: value }));
//   //   if (
//   //     newValue.trim() !== "" &&
//   //     (name === "firstName" || name === "lastName")
//   //   ) {
//   //     setIsViewTips(true);
//   //   } else {
//   //     setIsViewTips(false);
//   //   }
//   //   // Aktualizacja błędów w locie (tylko dla danego pola)
//   //   setErrors((prev) => {
//   //     const newErrors = validateFunction({ ...formData, [name]: value });

//   //     return {
//   //       ...prev,
//   //       [name]: newErrors?.[name] || "",
//   //     };
//   //   });
//   // };
//   // 2. Obsługa Błędów Serwera
//   const setServerMessage = (msg) => {
//     setMessage(msg);
//   };

//   // 3. Walidacja Całego Formularza (przed wysłaniem)
//   const validateForm = () => {
//     // Weryfikacja Anty-Spam
//     if (!validateAntySpam()) {
//       return false;
//     }

//     const validationErrors = validateFunction(formData);

//     if (validationErrors) {
//       setErrors(validationErrors);
//       return false;
//     }

//     setErrors({}); // Wyczyść błędy, jeśli walidacja pomyślna
//     return true;
//   };
//   const setFormDataWithValidation = (newData) => {
//     setFormData(newData);

//     // Waliduj WSZYSTKIE pola z nowych danych
//     const newErrors = validateFunction(newData);
//     setErrors(newErrors || {});
//   };
//   // Zwrócenie stanu i funkcji potrzebnych komponentowi
//   return {
//     formData,
//     setFormData, // Może być przydatne do resetowania
//     errors,
//     setErrors,
//     message,
//     setServerMessage,
//     handleChange,
//     validateForm,
//     resetForm,
//     isViewTips,
//     setIsViewTips,
//     handleChangeTip,
//     setFormDataWithValidation,
//     // Anty-spam
//     testValue,
//     setTestValue,
//     antySpamError,
//   };
// };
// export default useForm;
