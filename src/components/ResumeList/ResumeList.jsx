import { useNavigate } from "react-router-dom";
import "./ResumeList.css";

import usePagination from "../../hooks/usePagination.jsx";
import useResumeManager from "../../hooks/UseResumeManager.jsx";

// components
import ResumeCard from "../ResumeCard/ResumeCard";
import ResumeEmptyState from "../ResumeEmptyState/ResumeEmptyState";
import RenderLoader from "../RenderLoader/RenderLoader";
import PaginationUX from "../PaginationUX/PaginationUX.jsx";

const ResumeList = ({ onModal, onEdit, refreshTrigger, onCountUpdate }) => {
  const navigate = useNavigate();

  const ITEM_PER_PAGE =
    Number.parseInt(import.meta.env.VITE_APP_ITEM_PER_PAGE, 10) || 4;

  const { resumes, loading, actionLoading, confirmDelete, copyResume } =
    useResumeManager(refreshTrigger, onCountUpdate);

  const { currentPage, currentPageData, totalPages, handlePageChange } =
    usePagination(resumes, ITEM_PER_PAGE);

  if (loading) {
    return <RenderLoader show={loading} />;
  }

  if (!resumes.length) {
    return <ResumeEmptyState onActionClick={onModal} />;
  }

  return (
    <div className="resumeList">
      <h2 className="resumeList__title">Twoje Rezime</h2>

      <div
        key={currentPage}
        className="resumeList__flex resumeList__flex--animated"
      >
        {currentPageData.map((cv, index) => (
          <ResumeCard
            key={cv.id}
            cv={cv}
            onPreview={() => navigate(`/preview/${cv.id}`)}
            onEdit={() => onEdit(cv.id)}
            onDelete={() => confirmDelete(cv.id)}
            onCopy={() => copyResume(cv.id)}
            disabled={actionLoading}
          />
        ))}
      </div>

      <PaginationUX
        totalPages={totalPages}
        currentPage={currentPage}
        handlePageChange={handlePageChange}
        size="large"
      />
    </div>
  );
};

export default ResumeList;
