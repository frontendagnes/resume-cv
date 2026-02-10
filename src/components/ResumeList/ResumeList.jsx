import { useEffect, useState, useCallback } from "react";
import "./ResumeList.css";
import { useStateValue } from "../../state/StateProvider";
import {
  ALERT_SUCCESS,
  DELETE_DIALOG,
  CLOSE_DIALOG,
  ALERT_ERROR,
} from "../../state/actionTypes";
import { deleteCv, getCVS, copyCV } from "../../api/cvFunction";
import ResumeCard from "../ResumeCard/ResumeCard";
import { useNavigate } from "react-router-dom";

const ResumeList = ({ onEdit, refreshTrigger }) => {
  const [, dispatch] = useStateValue();
  const navigate = useNavigate();

  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);

  const getResume = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getCVS();
      setCvs(response);
    } catch (error) {
      dispatch({ type: ALERT_ERROR, item: error.message });
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    getResume();
  }, [getResume, refreshTrigger]);

  const handleConfirmDelete = (cvId) => {
    dispatch({
      type: DELETE_DIALOG,
      title: "CV",
      item: "to CV",
      actions: () => handleDelete(cvId),
    });
  };

  const handleDelete = async (id) => {
    try {
      await deleteCv(id);
      setCvs((prev) => prev.filter((cv) => cv.id !== id));

      dispatch({ type: ALERT_SUCCESS, item: "CV zostało usunięte poprawnie" });
      dispatch({ type: CLOSE_DIALOG });
    } catch {
      dispatch({
        type: ALERT_ERROR,
        item: "Wystąpił błąd podczas komunikacji z serwerem.",
      });
    }
  };
  const handleCopy = async (id) => {
    try {
      await copyCV(id);
      dispatch({
        type: ALERT_SUCCESS,
        item: "CV zostało skopiowane poprawnie",
      });
      getResume();
    } catch (error) {
      console.error("Błąd podczas kopiowania CV:", error.message);
      dispatch({
        type: ALERT_ERROR,
        item: error.message || "Wystąpił błąd podczas komunikacji z serwerem.",
      });
    }
  };
  if (loading) return <p>Ładowanie CV...</p>;

  if (!cvs.length) return <p>Nie masz jeszcze żadnego CV</p>;

  return (
    <div className="resumeList">
      <h2 className="resumeList__title">Twoje Rezime</h2>

      <div className="resumeList__flex">
        {cvs.map((cv) => (
          <ResumeCard
            key={cv.id}
            cv={cv}
            onPreview={() => navigate(`/preview/${cv.id}`)}
            onEdit={() => onEdit(cv.id)}
            onDelete={() => handleConfirmDelete(cv.id)}
            onCopy={() => handleCopy(cv.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default ResumeList;
