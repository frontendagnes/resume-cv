import { useNavigate } from "react-router-dom";
import "./ResumeList.css";
import useResumeManager from "../../hooks/UseResumeManager.jsx";
//components
import ResumeCard from "../ResumeCard/ResumeCard";
import ResumeEmptyState from "../ResumeEmptyState/ResumeEmptyState";
import RenderLoader from "../RenderLoader/RenderLoader";
const ResumeList = ({ onModal, onEdit, refreshTrigger, onCountUpdate }) => {
  const navigate = useNavigate();

  const { resumes, loading, actionLoading, confirmDelete, copyResume } =
    useResumeManager(refreshTrigger, onCountUpdate);

  if (loading) {
    return <RenderLoader />;
  }

  if (!resumes.length) {
    return <ResumeEmptyState onActionClick={onModal} />;
  }

  return (
    <div className="resumeList">
      <h2 className="resumeList__title">Twoje Rezime</h2>
      <div className="resumeList__flex">
        {resumes.map((cv) => (
          <ResumeCard
            key={cv.id}
            cv={cv}
            onPreview={() => navigate(`/preview/${cv.id}`)}
            onEdit={() => onEdit(cv.id)}
            onDelete={() => confirmDelete(cv.id)}
            onCopy={() => copyResume(cv.id)}
            disabled={actionLoading} // ✅ Disable podczas operacji
          />
        ))}
      </div>
    </div>
  );
};

export default ResumeList;