// src/hooks/useOfflineSync.jsx

import { useCallback, useEffect, useRef } from "react";

import api from "../api/api";

import {
  getPendingFromDb,
  updateSyncQueueItem,
  removeFromPendingDb,
  removeCVOperationsFromQueue,
  saveCVToDb,
  // getCVFromDb,
  deleteCVFromDb,
  deletePersonalDataFromDb,
  cachePersonalData,
  // isPersonalDataInitialized,
  markPersonalDataInitialized,
  removeInvalidPersonalPostOperations,
  removePersonalOperationsFromQueue,
  removePersonalOperationsAlreadySynced,
  normalizeCVSaveOperationsInQueue,
  removeCVQueueOperationIfUnchanged,
} from "../api/db";

import { getPersonalData } from "../api/personalFunctions";

import { fetchPersonalData } from "../api/fetchFunctions.jsx";

import { useStateValue } from "../state/StateProvider.jsx";

const MAX_RETRIES = 5;

const BASE_RETRY_DELAY = 2000;

const MAX_RETRY_DELAY = 5 * 60 * 1000;

// ============================================================
// RETRY
// ============================================================

const getRetryDelay = (retryCount) => {
  const delay = BASE_RETRY_DELAY * Math.pow(2, retryCount);

  return Math.min(delay, MAX_RETRY_DELAY);
};

// ============================================================
// POBRANIE PRAWDZIWEGO ID Z ODPOWIEDZI SERWERA
// ============================================================

const getServerId = (data) => {
  if (!data || typeof data !== "object") {
    return null;
  }

  return data.id || data._id || data.cvId || null;
};

// ============================================================
// WALIDACJA POST PERSONAL
// ============================================================
//
// POST PersonalData jest poprawny tylko wtedy,
// gdy dotyczy lokalnego rekordu TEMP.
//
// Nie chcemy nigdy wysłać:
//
// POST personal/123
//
// ponieważ rekord z prawdziwym ID już istnieje.
// ============================================================

const isValidPersonalPost = (operation) => {
  if (operation?.entity !== "personal" || operation?.type !== "POST") {
    return true;
  }

  const localId = String(operation?.localId || "");

  return localId.startsWith("personal_temp_");
};

// ============================================================
// INICJALIZACJA PERSONAL DATA
// ============================================================

export const useOfflineSync = () => {
  const [state, dispatch] = useStateValue();

  const isLoggedIn = state?.user?.isLoggedIn === true;

  const userId = state?.user?.userId || null;

  const syncInProgressRef = useRef(false);

  const personalInitialSyncUserRef = useRef(null);

  // ==========================================================
  // PIERWSZA INICJALIZACJA PERSONAL DATA
  // ==========================================================

  const initializePersonalData = useCallback(async () => {
    if (!isLoggedIn || !userId || !navigator.onLine) {
      return false;
    }

    try {
      console.log("👤 Pobieram aktualne PersonalData z serwera...");

      // ======================================================
      // 1. NAJPIERW GET
      // ======================================================

      const serverData = await getPersonalData(true);

      // ======================================================
      // 2. USUWAMY Z KOLEJKI OPERACJE,
      //    KTÓRE NIE SĄ JUŻ POTRZEBNE
      // ======================================================

      await removePersonalOperationsAlreadySynced(serverData);

      // ======================================================
      // 3. STARE BŁĘDNE POST-Y
      // ======================================================

      await removeInvalidPersonalPostOperations();

      // ======================================================
      // 4. OZNACZAMY INICJALIZACJĘ
      // ======================================================

      await markPersonalDataInitialized(userId);

      personalInitialSyncUserRef.current = String(userId);

      console.log(
        "✅ PersonalData pobrane z serwera. Brak automatycznego zapisu.",
      );

      return true;
    } catch (error) {
      console.warn("⚠️ Nie udało się pobrać PersonalData z serwera.", error);

      return false;
    }
  }, [isLoggedIn, userId]);

  // ==========================================================
  // SYNCHRONIZACJA KOLEJKI
  // ==========================================================

  const syncOfflineData = useCallback(async () => {
    if (
      !isLoggedIn ||
      !userId ||
      !navigator.onLine ||
      syncInProgressRef.current
    ) {
      return;
    }

    syncInProgressRef.current = true;

    console.log("🌐 Rozpoczynam synchronizację kolejki...");

    try {
      // ----------------------------------------------------
      // NAJPIERW INICJALIZACJA PERSONAL DATA
      // ----------------------------------------------------

      const initialized = await initializePersonalData();

      if (!initialized) {
        console.warn(
          "⚠️ PersonalData nie zostało zainicjalizowane. Przerywam synchronizację.",
        );

        return;
      }

      // ----------------------------------------------------
      // NORMALIZACJA OPERACJI CV
      // ----------------------------------------------------
      //
      // Wszystkie operacje zapisu CV muszą być wykonywane
      // przez POST /save-cv.
      //
      // Normalizacja usuwa również starsze, zdublowane
      // operacje zapisu CV.
      // ----------------------------------------------------

      await normalizeCVSaveOperationsInQueue();

      // ----------------------------------------------------
      // POBIERAMY AKTUALNĄ KOLEJKĘ
      // ----------------------------------------------------

      const pending = await getPendingFromDb();

      if (!Array.isArray(pending) || pending.length === 0) {
        console.log("✅ Kolejka synchronizacji jest pusta.");

        return;
      }

      // ----------------------------------------------------
      // Najstarsze operacje wykonujemy pierwsze.
      // ----------------------------------------------------

      pending.sort(
        (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
      );

      let personalChanged = false;

      let cvChanged = false;

      // ====================================================
      // WYKONANIE KOLEJKI
      // ====================================================

      for (const operation of pending) {
        if (!navigator.onLine) {
          break;
        }

        // --------------------------------------------------
        // Stary / błędny POST PersonalData.
        //
        // POST może dotyczyć wyłącznie personal_temp_*.
        // --------------------------------------------------

        if (
          operation.entity === "personal" &&
          operation.type === "POST" &&
          !isValidPersonalPost(operation)
        ) {
          console.warn("🧹 Usuwam nieprawidłowy POST PersonalData:", operation);

          await removeFromPendingDb(operation.id);

          continue;
        }

        // --------------------------------------------------
        // Operacja ma jeszcze poczekać z retry.
        // --------------------------------------------------

        if ((operation.nextAttemptAt || 0) > Date.now()) {
          continue;
        }

        try {
          console.log("📤 Wysyłam operację:", {
            id: operation.id,
            entity: operation.entity,
            localId: operation.localId,
            type: operation.type,
          });

          let operationToExecute = operation;

          // =================================================
          // NORMALIZACJA ZAPISU CV
          // =================================================
          //
          // Backend obsługuje zapis i aktualizację CV
          // przez POST /save-cv.
          //
          // Dla CV TEMP nie wysyłamy lokalnego ID.
          //
          // Dla istniejącego CV przekazujemy prawdziwe ID
          // w payloadzie.
          // =================================================

          if (
            operation.entity === "cv" &&
            ["POST", "PUT"].includes(operation.type)
          ) {
            const localId = String(operation.localId || "");

            const payload = {
              ...(operation.payload || {}),
            };

            if (localId.startsWith("temp_")) {
              delete payload.id;
            } else if (localId) {
              payload.id = localId;
            }

            operationToExecute = {
              ...operation,
              type: "POST",
              endpoint: "/save-cv",
              payload,
            };
          }
          console.log("🔍 OPERACJA PO NORMALIZACJI:", {
            originalType: operation.type,
            finalType: operationToExecute.type,
            originalEndpoint: operation.endpoint,
            finalEndpoint: operationToExecute.endpoint,
            entity: operationToExecute.entity,
            localId: operationToExecute.localId,
            payloadId: operationToExecute.payload?.id,
          });
          const response = await executeOperation(operationToExecute);

          // =================================================
          // CV
          // =================================================

          if (operation.entity === "cv") {
            if (operation.type === "DELETE") {
              await handleSuccessfulCVDelete(operation);

              await removeFromPendingDb(operation.id);
            } else {
              await handleSuccessfulCV(operationToExecute, response);

              // ------------------------------------------------
              // Usuwamy operację tylko wtedy, gdy od momentu
              // jej pobrania z kolejki nie została zmieniona.
              // ------------------------------------------------

              await removeCVQueueOperationIfUnchanged(
                operation.id,
                operation.updatedAt,
              );
            }

            cvChanged = true;
          }

          // =================================================
          // PERSONAL DATA
          // =================================================

          if (operation.entity === "personal") {
            await handleSuccessfulPersonal(operation, response);

            personalChanged = true;
          }

          // --------------------------------------------------
          // Usuwamy AKTUALNĄ operację.
          //
          // handleSuccessfulPersonal dodatkowo usuwa
          // pozostałe stare operacje dla tego rekordu.
          // --------------------------------------------------

          if (operation.entity !== "cv") {
            await removeFromPendingDb(operation.id);
          }
        } catch (error) {
          console.error(`❌ Błąd operacji ${operation.id}:`, error);

          const status =
            error?.status || error?.statusCode || error?.response?.status || 0;

          const errorMessage = String(error?.message || "");

          // --------------------------------------------------
          // Wykrywanie 404 / brak zasobu
          // --------------------------------------------------

          const isNotFound =
            status === 404 ||
            errorMessage.includes("Nie znaleziono") ||
            errorMessage.includes("brak uprawnień");

          // ==================================================
          // DELETE + 404
          // ==================================================

          if (operation.type === "DELETE" && isNotFound) {
            console.warn(
              `🗑️ Zasób ${operation.localId} nie istnieje na serwerze. Czyszczę kolejkę.`,
            );

            if (operation.entity === "cv" && operation.localId) {
              await handleSuccessfulCVDelete(operation);

              await removeCVOperationsFromQueue(operation.localId);

              cvChanged = true;
            } else if (operation.entity === "personal" && operation.localId) {
              await deletePersonalDataFromDb(operation.localId);

              await removePersonalOperationsFromQueue(operation.localId);

              personalChanged = true;
            } else {
              await removeFromPendingDb(operation.id);
            }

            // ------------------------------------------------
            // Tablica pending jest już nieaktualna.
            // Kończymy ten cykl.
            // ------------------------------------------------

            break;
          }

          // ==================================================
          // RETRY
          // ==================================================

          const retryCount = (operation.retryCount || 0) + 1;

          if (retryCount > MAX_RETRIES) {
            await updateSyncQueueItem(operation.id, {
              retryCount,

              nextAttemptAt: Date.now() + 60 * 60 * 1000,

              lastError: {
                message: errorMessage || "Nieznany błąd",
                status,
              },
            });

            continue;
          }

          const delay = getRetryDelay(retryCount - 1);

          await updateSyncQueueItem(operation.id, {
            retryCount,

            nextAttemptAt: Date.now() + delay,

            lastError: {
              message: errorMessage || "Nieznany błąd",
              status,
            },
          });
        }
      }

      // ======================================================
      // CV SYNCHRONIZOWANE
      // ======================================================

      if (cvChanged) {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent("cv-synced"));
        }, 100);
      }

      // ======================================================
      // PERSONAL DATA SYNCHRONIZOWANE
      // ======================================================
      //
      // GET wykonujemy ponownie TYLKO jeżeli rzeczywiście
      // wykonaliśmy operację PersonalData.
      // ======================================================

      if (personalChanged) {
        await fetchPersonalData(dispatch, false);
      }
    } catch (error) {
      console.error("🔴 Błąd głównej synchronizacji:", error);
    } finally {
      syncInProgressRef.current = false;

      console.log("🏁 Synchronizacja zakończona.");
    }
  }, [dispatch, initializePersonalData, isLoggedIn, userId]);

  // ==========================================================
  // START PO ZALOGOWANIU
  // ==========================================================

  useEffect(() => {
    if (isLoggedIn && userId && navigator.onLine) {
      syncOfflineData();
    }
  }, [isLoggedIn, userId, syncOfflineData]);

  // ==========================================================
  // POWRÓT ONLINE
  // ==========================================================

  useEffect(() => {
    const handleOnline = () => {
      if (isLoggedIn && userId) {
        syncOfflineData();
      }
    };

    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [isLoggedIn, userId, syncOfflineData]);
};

// ============================================================
// WYKONANIE OPERACJI
// ============================================================

const executeOperation = async (operation) => {

  if (!operation) {
    throw new Error("Brak operacji.");
  }

  const { type, endpoint, payload } = operation;
console.log("🚀 EXECUTE OPERATION:", {
  type,
  endpoint,
});
  switch (type) {
    case "POST":
      return api.post(endpoint, payload);

    case "PUT":
      return api.put(endpoint, payload);

    case "DELETE":
      return api.delete(endpoint);

    default:
      throw new Error(`Nieobsługiwany typ: ${type}`);
  }
};

// ============================================================
// CV DELETE
// ============================================================

const handleSuccessfulCVDelete = async (operation) => {
  if (operation.localId) {
    await deleteCVFromDb(operation.localId);
  }
};

// ============================================================
// CV SAVE
// ============================================================

const handleSuccessfulCV = async (operation, response) => {
  const savedCV = response?.data || response;

  const realId = getServerId(savedCV);

  const localId = operation.localId;

  const finalId = realId || localId;

  await saveCVToDb({
    ...(operation.payload || {}),

    ...savedCV,

    id: finalId,

    isOffline: false,
  });

  if (
    localId &&
    String(localId).startsWith("temp_") &&
    realId &&
    String(realId) !== String(localId)
  ) {
    await deleteCVFromDb(localId);
  }
};

// ============================================================
// PERSONAL DATA - SUKCES SYNCHRONIZACJI
// ============================================================

const handleSuccessfulPersonal = async (operation, response) => {
  const savedData = response?.data || response;

  const localId = operation.localId;

  const realId = savedData?.id || savedData?._id || null;

  const finalId = realId || localId;

  // --------------------------------------------------------
  // Zapisujemy stan zwrócony przez serwer.
  // --------------------------------------------------------

  await cachePersonalData({
    ...(operation.payload || {}),

    ...savedData,

    id: finalId,

    isOffline: false,

    syncStatus: "synced",
  });

  // --------------------------------------------------------
  // Jeżeli był to lokalny TEMP,
  // usuwamy lokalny rekord TEMP.
  // --------------------------------------------------------

  if (
    localId &&
    String(localId).startsWith("personal_temp_") &&
    realId &&
    String(realId) !== String(localId)
  ) {
    await deletePersonalDataFromDb(localId);
  }

  // --------------------------------------------------------
  // KLUCZOWE:
  //
  // Udana synchronizacja oznacza, że nie potrzebujemy
  // żadnej starej operacji dla tego rekordu.
  // --------------------------------------------------------

  if (localId) {
    await removePersonalOperationsFromQueue(localId);
  }

  // --------------------------------------------------------
  // Jeżeli backend nadał prawdziwe ID,
  // czyścimy również ewentualne operacje zapisane
  // już pod prawdziwym ID.
  // --------------------------------------------------------

  if (realId && String(realId) !== String(localId)) {
    await removePersonalOperationsFromQueue(realId);
  }
};

export default useOfflineSync;
