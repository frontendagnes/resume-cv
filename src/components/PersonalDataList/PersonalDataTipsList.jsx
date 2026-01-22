import { useCallback, useEffect, useRef } from "react";
import "./PersonalDataTipsList.css";
import { useStateValue } from "../../state/StateProvider";
import useListNavigation from "../../hooks/useListNavigation";
import { AnimatePresence, motion } from "framer-motion";

function PersonalDataTipsList({ formData, onFormData, onIsViewTips }) {
  const { firstName, lastName } = formData;
  const [{ personalData }] = useStateValue();
  const listContainerRef = useRef(null);

  const filteredData = personalData.filter((item) => {
    if (!firstName && !lastName) return false;
    const searchFirst = firstName.toLowerCase();
    const searchLast = lastName.toLowerCase();
    const matchesFirst = item.firstName.toLowerCase().includes(searchFirst);
    const matchesLast = item.lastName.toLowerCase().includes(searchLast);
    return matchesFirst && matchesLast;
  });

  const fillFields = useCallback(
    (item) => {
      onFormData({
        firstName: item.firstName,
        lastName: item.lastName,
        email: item.email,
        phone: item.phone,
        city: item.city,
      });
      onIsViewTips(false); // Zamknij po wyborze
    },
    [onFormData, onIsViewTips]
  );

  const { selectedIndex, changeIndex } = useListNavigation(
    filteredData,
    onIsViewTips,
    fillFields
  );

  const handleClick = useCallback(
    (item, index) => {
      changeIndex(item, index);
      fillFields(item);
    },
    [changeIndex, fillFields]
  );

  useEffect(() => {
    if (
      listContainerRef.current &&
      selectedIndex !== null &&
      filteredData.length > 0
    ) {
      const activeElement = listContainerRef.current.querySelector(
        `.personalDataTipsList__item--active`
      );
      if (activeElement) {
        activeElement.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }
    }
  }, [selectedIndex, filteredData]);

  if (filteredData.length === 0) {
    return (
      <div className="personalDataTipsList--empty">
        Nic nie odpowiada wpisanej frazie, wporwadź nowe dane!
      </div>
    );
  }

  return (
    <div className="personalDataTipsList">
      <ul ref={listContainerRef}>
        <AnimatePresence initial={true}>
        {filteredData.map(
          (
            item,
            index
          ) => (
          <motion.li
              key={item.id}
              layout

              onClick={() => {handleClick(item, index)}}
              className={`personalDataTipsList__item ${
                selectedIndex === index
                  ? "personalDataTipsList__item--active"
                  : ""
              }`}
            >
              <div>
                {item.firstName} {item.lastName} {item.phone} {item.email}{" "}
                {item.city}
              </div>
            </motion.li>
          )
        )}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export default PersonalDataTipsList;