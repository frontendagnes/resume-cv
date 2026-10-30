// hooks/useCVManager.js
import { useState, useCallback, useEffect } from "react";
import { useStateValue } from "../state/StateProvider";
import {
  ALERT_SUCCESS,
  DELETE_DIALOG,
  CLOSE_DIALOG,
  ALERT_ERROR,
} from "../state/actionTypes";
import { useOnlineStatus } from "./useOnlineStatus";
import { deleteCv, getCVS, copyCV } from "../api/cvFunction";

const useResumeManager = (refreshTrigger, onCountUpdate) => {
  const [, dispatch] = useStateValue();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const isOnline = useOnlineStatus(); // Hook do sprawdzania statusu online/offline
  // Fetch CVs
  const fetchResumes = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getCVS();
      setResumes(response);
    } catch (error) {
      dispatch({
        type: ALERT_ERROR,
        item: error.message || "Nie udało się pobrać CV",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch + refresh on trigger
  useEffect(() => {
    fetchResumes();
  }, [fetchResumes, refreshTrigger]);

  // Update count callback
  useEffect(() => {
    if (typeof onCountUpdate === "function") {
      onCountUpdate(resumes.length);
    }
  }, [resumes.length, onCountUpdate]);

  // Delete CV
  const deleteResume = useCallback(async (id) => {
    try {
      setActionLoading(true);
      await deleteCv(id);
      setResumes((prev) => prev.filter((cv) => cv.id !== id));
      dispatch({
        type: ALERT_SUCCESS,
        item: "CV zostało usunięte poprawnie",
      });
      dispatch({ type: CLOSE_DIALOG });
    } catch (error) {
      dispatch({
        type: ALERT_ERROR,
        item: error.message || "Wystąpił błąd podczas usuwania CV",
      });
    } finally {
      setActionLoading(false);
    }
  }, []);

  // Show delete confirmation
  const confirmDelete = useCallback(
    (cvId) => {
      // 1. BLOKADA OFFLINE: Przerwij akcję, jeśli brak sieci
      if (!isOnline) {
        dispatch({
          type: ALERT_ERROR,
          item: "Usuwanie jest niedostępne w trybie offline. Połącz się z siecią.",
        });
        return;
      }
      dispatch({
        type: DELETE_DIALOG,
        title: "CV",
        item: "to CV",
        actions: () => deleteResume(cvId),
      });
    },
    [deleteResume, isOnline],
  ); // ✅ deleteResume jest stabilny

  // Copy CV
  const copyResume = useCallback(
    async (id) => {
      try {
        setActionLoading(true);
        await copyCV(id);
        dispatch({
          type: ALERT_SUCCESS,
          item: "CV zostało skopiowane poprawnie",
        });
        await fetchResumes(); // Refresh list
      } catch (error) {
        dispatch({
          type: ALERT_ERROR,
          item: error.message || "Wystąpił błąd podczas kopiowania CV",
        });
      } finally {
        setActionLoading(false);
      }
    },
    [fetchResumes],
  ); // ✅ fetchResumes jest stabilny

  return {
    resumes,
    loading,
    actionLoading,
    fetchResumes,
    deleteResume,
    confirmDelete,
    copyResume,
  };
};

export default useResumeManager;
