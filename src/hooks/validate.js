export const validateTest = (test) => {
  if (test) {
    return "Nie przeszedłeś filtra antyspamowego. Odśwież stronę i spróbuj jeszcze raz";
  }

  return null;
};
