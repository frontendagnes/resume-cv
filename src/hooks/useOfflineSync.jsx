// src/hooks/useOfflineSync.jsx

import { useCallback, useEffect, useRef } from "react";

import api from "../api/api";

import {
  cachePersonalData,
  deleteCVFromDb,
  deletePersonalDataFromDb,
  getPendingFromDb,
  isPersonalDataInitialized,
  markPersonalDataInitialized,
  removeCVOperationsFromQueue,
  removeFromPendingDb,
  removeInvalidPersonalPostOperations,
  removePersonalOperationsAlreadySynced,
  removePersonalOperationsFromQueue,
  saveCVToDb,
  updateSyncQueueItem,
} from "../api/db";

import { fetchPersonalData } from "../api/fetchFunctions.jsx";
import { getPersonalData } from "../api/personalFunctions";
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
// POST PersonalData może dotyczyć wyłącznie lokalnego
// rekordu tymczasowego:
//
// personal_temp_123
//
// Nie wolno wysyłać POST-a dla prawdziwego ID.
// ============================================================

const isValidPersonalPost = (operation) => {
  if (operation?.entity !== "personal" || operation?.type !== "POST") {
    return true;
  }

  const localId = String(operation?.localId || "");

  return localId.startsWith("personal_temp_");
};

// ============================================================
// WYKRYCIE TRWAŁEGO BŁĘDU DUPLIKATU PERSONAL DATA
// ============================================================
//
// Tego rodzaju błędów NIE RETRYUJEMY.
//
// Backend informuje wtedy, że rekord nie może zostać
// utworzony, ponieważ email lub numer telefonu już istnieje.
//
// Przykładowy backendowy komunikat:
//
// "Ten numer telefonu już istnieje w Twoich profilach."
//
// ============================================================

const isPermanentPersonalDuplicateError = (error) => {
  const status =
    error?.status || error?.statusCode || error?.response?.status || 0;

  const message = String(
    error?.message ||
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      "",
  ).toLowerCase();

  // ----------------------------------------------------------
  // Typowe statusy walidacji / konfliktu
  // ----------------------------------------------------------

  const isValidationStatus = status === 400 || status === 409;

  // ----------------------------------------------------------
  // DUPLIKAT NUMERU TELEFONU
  // ----------------------------------------------------------

  const duplicatePhone =
    message.includes("numer telefonu już istnieje") ||
    message.includes("telefon już istnieje") ||
    message.includes("phone already exists") ||
    message.includes("phone already exist");

  // ----------------------------------------------------------
  // DUPLIKAT E-MAILA
  // ----------------------------------------------------------

  const duplicateEmail =
    message.includes("email już istnieje") ||
    message.includes("e-mail już istnieje") ||
    message.includes("adres email już istnieje") ||
    message.includes("adres e-mail już istnieje") ||
    message.includes("email already exists") ||
    message.includes("e-mail already exists") ||
    message.includes("email already exist");

  // ----------------------------------------------------------
  // Niektóre backendy zwracają samo 400/409 z treścią
  // zawierającą "telefon", "phone", "email" lub "e-mail".
  // ----------------------------------------------------------

  const genericPersonalValidation =
    isValidationStatus &&
    (message.includes("telefon") ||
      message.includes("phone") ||
      message.includes("email") ||
      message.includes("e-mail"));

  return duplicatePhone || duplicateEmail || genericPersonalValidation;
};

// ============================================================
// HOOK
// ============================================================

export const useOfflineSync = () => {
  const [state, dispatch] = useStateValue();

  const isLoggedIn = state?.user?.isLoggedIn === true;

  const userId = state?.user?.userId || null;

  // ----------------------------------------------------------
  // Zabezpieczenie przed uruchomieniem kilku synchronizacji
  // równocześnie.
  // ----------------------------------------------------------

  const syncInProgressRef = useRef(false);

  // ----------------------------------------------------------
  // Zapamiętujemy użytkownika, dla którego inicjalizacja
  // została już wykonana w bieżącej sesji Reacta.
  //
  // Trwały status znajduje się również w IndexedDB.
  // ----------------------------------------------------------

  const personalInitialSyncUserRef = useRef(null);

  // ==========================================================
  // PIERWSZA INICJALIZACJA PERSONAL DATA
  // ==========================================================

  const initializePersonalData = useCallback(async () => {
    if (!isLoggedIn || !userId || !navigator.onLine) {
      return false;
    }

    const normalizedUserId = String(userId);

    // ------------------------------------------------------
    // Jeżeli w tej sesji już wykonaliśmy inicjalizację,
    // nie robimy jej drugi raz.
    // ------------------------------------------------------

    if (personalInitialSyncUserRef.current === normalizedUserId) {
      return true;
    }

    try {
      // ----------------------------------------------------
      // NAJPIERW SPRAWDZAMY INDEXEDDB
      // ----------------------------------------------------
      //
      // To jest trwała informacja, że ten użytkownik został
      // już raz pobrany z serwera.
      // ----------------------------------------------------

      const alreadyInitialized = await isPersonalDataInitialized(userId);

      if (alreadyInitialized) {
        console.log(
          "✅ PersonalData było już wcześniej zainicjalizowane. Pomijam GET.",
        );

        personalInitialSyncUserRef.current = normalizedUserId;

        return true;
      }

      // ----------------------------------------------------
      // PIERWSZE POBRANIE DLA TEGO UŻYTKOWNIKA
      // ----------------------------------------------------

      console.log(
        "👤 Pierwsza inicjalizacja PersonalData. Pobieram dane z serwera...",
      );

      const serverData = await getPersonalData(true);

      // ----------------------------------------------------
      // USUWAMY OPERACJE, KTÓRE NIE SĄ JUŻ POTRZEBNE
      //
      // Ta funkcja musi zostawić wyłącznie naprawdę nowe
      // TEMP POST-y oraz rzeczywiście niezsynchronizowane
      // PUT-y.
      // ----------------------------------------------------

      await removePersonalOperationsAlreadySynced(serverData);

      // ----------------------------------------------------
      // USUWAMY STARE NIEPRAWIDŁOWE POST-Y
      // ----------------------------------------------------

      await removeInvalidPersonalPostOperations();

      // ----------------------------------------------------
      // OZNACZAMY PERSONAL DATA JAKO ZAINICJALIZOWANE
      // ----------------------------------------------------

      await markPersonalDataInitialized(userId);

      personalInitialSyncUserRef.current = normalizedUserId;

      console.log("✅ Pierwsza inicjalizacja PersonalData zakończona.");

      return true;
    } catch (error) {
      console.warn("⚠️ Nie udało się zainicjalizować PersonalData.", error);

      return false;
    }
  }, [isLoggedIn, userId]);

  // ==========================================================
  // GŁÓWNA SYNCHRONIZACJA KOLEJKI
  // ==========================================================

  const syncOfflineData = useCallback(async () => {
    // ------------------------------------------------------
    // NIE URUCHAMIAMY:
    // - przed zalogowaniem
    // - bez userId
    // - offline
    // - gdy synchronizacja już trwa
    // ------------------------------------------------------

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
      // NAJPIERW PERSONAL DATA
      // ----------------------------------------------------

      const initialized = await initializePersonalData();

      if (!initialized) {
        console.warn(
          "⚠️ PersonalData nie zostało zainicjalizowane. Przerywam synchronizację.",
        );

        return;
      }

      // ----------------------------------------------------
      // POBIERAMY AKTUALNĄ KOLEJKĘ
      // ----------------------------------------------------

      const pending = await getPendingFromDb();

      if (!Array.isArray(pending) || pending.length === 0) {
        console.log("✅ Kolejka synchronizacji jest pusta.");

        return;
      }

      // ----------------------------------------------------
      // NAJSTARSZE OPERACJE WYKONUJEMY PIERWSZE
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
        // NIEPRAWIDŁOWY POST PERSONAL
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
        // RETRY JESZCZE NIE JEST GOTOWY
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

          const response = await executeOperation(operation);

          // ==================================================
          // CV
          // ==================================================

          if (operation.entity === "cv") {
            if (operation.type === "DELETE") {
              await handleSuccessfulCVDelete(operation);
            } else {
              await handleSuccessfulCV(operation, response);
            }

            cvChanged = true;
          }

          // ==================================================
          // PERSONAL DATA
          // ==================================================

          if (operation.entity === "personal") {
            await handleSuccessfulPersonal(operation, response);

            personalChanged = true;
          }

          // --------------------------------------------------
          // UDANA OPERACJA
          // --------------------------------------------------

          await removeFromPendingDb(operation.id);
        } catch (error) {
          console.error(`❌ Błąd operacji ${operation.id}:`, error);

          const status =
            error?.status || error?.statusCode || error?.response?.status || 0;

          const errorMessage = String(
            error?.message ||
              error?.response?.data?.message ||
              error?.response?.data?.error ||
              "",
          );

          // ==================================================
          // PERSONAL POST + TRWAŁY DUPLIKAT
          // ==================================================
          //
          // KLUCZOWA POPRAWKA.
          //
          // Nie retryujemy:
          //
          // "Ten numer telefonu już istnieje..."
          //
          // ani:
          //
          // "Ten email już istnieje..."
          //
          // Zamiast tego kasujemy WSZYSTKIE operacje
          // dla tego samego localId.
          //
          // Jest to szczególnie ważne, gdy IndexedDB
          // zawiera już np.:
          //
          // 194
          // 195
          // 196
          // 197
          // ...
          //
          // wszystkie dla tego samego:
          //
          // personal_temp_1786534308792_lpdcwv
          //
          // ==================================================

          if (
            operation.entity === "personal" &&
            operation.type === "POST" &&
            isPermanentPersonalDuplicateError(error)
          ) {
            console.warn(
              "🧹 Wykryto trwały konflikt PersonalData. Usuwam wszystkie operacje tego rekordu z kolejki:",
              {
                localId: operation.localId,
                operationId: operation.id,
                message: errorMessage,
                status,
              },
            );

            if (operation.localId) {
              await removePersonalOperationsFromQueue(operation.localId);
            } else {
              await removeFromPendingDb(operation.id);
            }

            // ----------------------------------------------
            // Po konflikcie odświeżymy stan PersonalData.
            // Nie dodajemy ponownie operacji do kolejki.
            // ----------------------------------------------

            personalChanged = true;

           break;
          }

          // ==================================================
          // 404 / BRAK ZASOBU
          // ==================================================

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

            // Tablica pending jest już nieaktualna,
            // więc kończymy ten cykl.
            break;
          }

          // ==================================================
          // POZOSTAŁE BŁĘDY → RETRY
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
      // GET wykonujemy tylko wtedy, gdy:
      // - rzeczywiście wykonaliśmy zmianę PersonalData,
      // - albo wykryliśmy konflikt i wyczyściliśmy lokalną
      //   kolejkę.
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

  // --------------------------------------------------------
  // Jeżeli CV było TEMP, usuwamy jego lokalny rekord
  // po otrzymaniu prawdziwego ID.
  // --------------------------------------------------------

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
  // Zapisujemy dane zwrócone przez serwer.
  // --------------------------------------------------------

  await cachePersonalData({
    ...(operation.payload || {}),
    ...savedData,
    id: finalId,
    isOffline: false,
    syncStatus: "synced",
  });

  // --------------------------------------------------------
  // TEMP -> prawdziwe ID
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
  // Udana synchronizacja oznacza, że wszystkie stare
  // operacje tego lokalnego rekordu są już niepotrzebne.
  // --------------------------------------------------------

  if (localId) {
    await removePersonalOperationsFromQueue(localId);
  }

  // --------------------------------------------------------
  // Czyścimy również operacje zapisane już pod prawdziwym ID.
  // --------------------------------------------------------

  if (realId && String(realId) !== String(localId)) {
    await removePersonalOperationsFromQueue(realId);
  }
};

export default useOfflineSync;