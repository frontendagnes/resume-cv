import { useState } from "react";
import "./Resume.css";
//components
import ResumeAddModal from "../ResumeAddModal/ResumeAddModal";
import ResumeList from "../ResumeList/ResumeList";
import ResumeDashboardHeader from "./ResumeHero/ResumeDashboardHeader.jsx";

function Resume() {
  const [modalMode, setModalMode] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [cvCount, setCvCount] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const openAddModal = () => setModalMode("new");
  const openEditModal = (id) => setModalMode(id);

  const closeModal = () => {
    setIsClosing(true);
    setRefreshTrigger((prev) => prev + 1); // odśwież od razu, nie czekaj
    setTimeout(() => {
      setIsClosing(false);
      setModalMode(null);
    }, 400);
  };

  return (
    <div className="resume dashboard">
      <ResumeDashboardHeader cvCount={cvCount} openAddModal={openAddModal} />

      <div className="resume__container">
        <ResumeList
          onEdit={openEditModal}
          onModal={openAddModal}
          refreshTrigger={refreshTrigger}
          onCountUpdate={setCvCount}
        />
      </div>
      {(modalMode || isClosing) && (
        <ResumeAddModal
          closeModal={closeModal}
          cvId={modalMode === "new" ? null : modalMode}
          isClosing={isClosing}
        />
      )}
    </div>
  );
}

export default Resume;
