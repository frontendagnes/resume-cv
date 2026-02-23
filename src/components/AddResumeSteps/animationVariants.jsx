// step 3

export const skillItemVariants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 10,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 500,
      damping: 30,
      mass: 1,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.5,
    x: 20,
    transition: {
      duration: 0.2,
    },
  },
};

// genericEntryList

export const cardVariants = {
  hidden: {
    opacity: 0,
    y: 10, // Delikatny wjazd z dołu zamiast z boku często lepiej współgra z layoutem
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: {
      duration: 0.2, // Krótki czas zapobiega "wiszeniu" karty
      ease: "easeInOut",
    },
  },
};
// Warianty dla kontenera listy (staggering - pojawianie się jeden po drugim)
export const listVariants = {
//   hidden: { opacity: 0, x: -20 },
  visible: {
    transition: {
      delayChildren: 0.1,
      staggerChildren: 0.1,
    },
  },
};

//extrasList

export const extrasListVariants = {
  initial: {
    opacity: 0,
    x: -15,
  },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      type: "tween",
      ease: "easeOut",
      duration: 0.3,
    },
  },
  exit: {
    opacity: 0,
    x: 60, // Płynne wysunięcie w prawo
    transition: {
      type: "tween",
      ease: "easeIn",
      duration: 0.2,
    },
  },
};