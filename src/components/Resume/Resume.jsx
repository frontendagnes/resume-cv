import { useState } from "react";
import "./Resume.css";

//components
import UploadImage from "../UploadImage/UploadImage";
import ButtonApp from "../ButtonApp/ButtonApp";
import ResumeAddModal from "../ResumeAddModal/ResumeAddModal";

function Resume() {
  const [addResume, setAddResume] = useState(false);
  return (
    <div className="resume">
      <h1>Aplikacja do wsytawiania CV</h1>
      <ButtonApp text="Wsytaw Cv" onClick={() => setAddResume(true)} />

      {/* <CvsLsit /> */}
      {addResume && <ResumeAddModal closeModal={() => setAddResume(false)} />}
    </div>
  );
}

export default Resume;
