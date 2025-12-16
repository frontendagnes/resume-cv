export const validateEmailAndPassword = (formData) => {
  let errors = {};

  if (!formData.email) {
    errors.email = "Email jest wymagany";
  } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
    errors.email = "Nieprawidłowy format email";
  }

  if (!formData.password) {
    errors.password = "Hasło jest wymagane";
  } else if (formData.password.length < 6) {
    errors.password = "Hasło musi mieć co najmniej 6 znaków";
  }

  return Object.keys(errors).length ? errors : null;
};

export const validateRegister = (formData) => {
  let errors = {};

  if (!formData.username) {
    errors.username = "Nazwa użytkownika jest wymagana";
  }
  if (!formData.email) {
    errors.email = "E-mail jest wymagany";
  } else if (
    !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/.test(formData.email)
  ) {
    errors.email = "Zły format e-mail";
  }

  if (!formData.password) {
    errors.password = "Hasło jest wymagane";
  } else if (formData.password.length < 6) {
    errors.password = "Hasło powinno mieć conajmniej 6 znaków";
  }

  if (!formData.confirmPassword) {
    errors.confirmPassword = "Musisz powtórzyć hasło";
  } else if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = "Podane hasła nie są takie same";
  }

  return Object.keys(errors).length ? errors : null;
};
// for ForgotPassword component
export const validateEmail = (email) => {
  if (!email) {
    return "Email jest wymagany";
  }
  if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/.test(email)) {
    return "Nieprawidłowy format email";
  }
  return null;
};

// for ResetPassword component
export const validatePassword = (formData) => {
  const errors = {};
  if (!formData.newPassword) {
    errors.newPassword = "Pole z hasłem jest wymagane";
  } else if (formData.newPassword.length < 6) {
    errors.newPassword = "Hasło powinno składać się conajmniej z 6 znaków";
  }
  if (!formData.confirmPassword) {
    errors.confirmPassword = "Hasło musi zostać powtórzone";
  } else if (formData.newPassword.length < 6) {
    errors.confirmPassword = "Hasło powinno składać się conajmniej z 6 znaków";
  }
  if (formData.newPassword !== formData.confirmPassword) {
    errors.confirmPassword = "Hasła nie są takie same";
  }
  return Object.keys(errors).length ? errors : null;
};

export const validationChangingPassword = (formData) => {
  const errors = {};
  if (!formData.currentPassword) {
    errors.currentPassword = "Pole z aktualnym hasłem jest wymagane";
  } else if (formData.currentPassword.length < 6) {
    errors.currentPassword = "Hasło powinno składać się conajmniej z 6 znaków";
  }
  if (!formData.newPassword) {
    errors.newPassword = "Pole z nowym hasłem jest wymagane";
  } else if (formData.newPassword.length < 6) {
    errors.newPassword = "Hasło powinno składać się conajmniej z 6 znaków";
  }
  if (!formData.confirmNewPassword) {
    errors.confirmNewPassword = "Hasło musi zostać powtórzone";
  } else if (formData.confirmNewPassword.length < 6) {
    errors.confirmNewPassword =
      "Hasło powinno składać się conajmniej z 6 znaków";
  }
  if (formData.newPassword !== formData.confirmNewPassword) {
    errors.confirmNewPassword = "Hasła nie są takie same";
  }
  return Object.keys(errors).length ? errors : null;
};
