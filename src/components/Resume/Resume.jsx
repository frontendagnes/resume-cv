import { useState } from "react";
import "./Resume.css";
//components
import ButtonApp from "../ButtonApp/ButtonApp";
import ResumeAddModal from "../ResumeAddModal/ResumeAddModal";
import ResumeList from "../ResumeList/ResumeList";

function Resume() {
  const [modalMode, setModalMode] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0); // ✅ Dodane

  const openAddModal = () => setModalMode("new");
  const openEditModal = (id) => setModalMode(id);

  const closeModal = () => {
    setModalMode(null);
    setRefreshTrigger((prev) => prev + 1); // ✅ Odświeża listę po zamknięciu
  };

  return (
    <div className="resume dashboard">
      <div className="resume__header">
        <h1>Aplikacja do tworzenia CV</h1>
        <ButtonApp
          text="Stwórz CV"
          onClick={openAddModal}
          style={{
            width: "60%",
            letterSpacing: "2px",
          }}
        />
      </div>

      <ResumeList onEdit={openEditModal} refreshTrigger={refreshTrigger} />

      {modalMode && (
        <ResumeAddModal
          closeModal={closeModal}
          cvId={modalMode === "new" ? null : modalMode}
        />
      )}
    </div>
  );
}

export default Resume;
