//syncQueue.js
import { initDB } from "./core";

// ============================================================
// 11. DODAWANIE OPERACJI DO KOLEJKI
// ============================================================
//
// ZASADY:
//
// 1. Ten sam entity + type + localId
//    = jedna oczekująca operacja.
//
// 2. POST i PUT są różnymi operacjami.
//
// 3. Kilka edycji offline tego samego rekordu
//    aktualizuje istniejącą operację.
//
// 4. Jeżeli istnieje:
//
//      POST personal_temp_123
//
//    kolejne edycje tego samego TEMP-a NIE mogą zamienić
//    POST-a na PUT-a.
//
//    POST pozostaje POST-em, a payload jest aktualizowany.
//
// 5. Dla PersonalData TEMP:
//
//      POST personal_temp_123
//      PUT  personal_temp_123
//
//    traktujemy jako operację tego samego rekordu.
//
//    PUT NIE tworzy nowej operacji.
//
//    Aktualizuje payload istniejącego POST-a.
//
// ============================================================

export const addToSyncQueue = async (action) => {
  if (!action || typeof action !== "object") {
    throw new Error("Brak operacji synchronizacji.");
  }

  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");

    const cursorRequest = store.openCursor();

    let foundExisting = false;

    cursorRequest.onsuccess = (event) => {
      const cursor = event.target.result;

      // --------------------------------------------------------
      // Nie znaleziono istniejącej operacji.
      // --------------------------------------------------------

      if (!cursor) {
        if (!foundExisting) {
          const newOperation = {
            ...action,
            createdAt: action.createdAt || Date.now(),
            updatedAt: Date.now(),
            retryCount: 0,
            nextAttemptAt: 0,
            lastError: null,
          };

          store.add(newOperation);
        }

        return;
      }

      const existing = cursor.value;

      // --------------------------------------------------------
      // Dopasowanie po:
      //
      // entity + type + localId
      //
      // Dzięki temu:
      //
      // personal + POST + temp123
      //
      // jest jedną operacją.
      // --------------------------------------------------------

      const sameLocalOperation =
        existing.entity === action.entity &&
        existing.type === action.type &&
        existing.localId &&
        action.localId &&
        String(existing.localId) === String(action.localId);

      const sameOperationKey =
        existing.operationKey &&
        action.operationKey &&
        existing.operationKey === action.operationKey;

      // --------------------------------------------------------
      // KLUCZOWA POPRAWKA
      //
      // Jeżeli istnieje:
      //
      // personal + POST + personal_temp_xxx
      //
      // a nowa operacja jest:
      //
      // personal + PUT + personal_temp_xxx
      //
      // to również traktujemy je jako operację tego samego
      // lokalnego rekordu.
      //
      // Dzięki temu kolejne edycje offline NIE tworzą osobnych
      // PUT-ów.
      // --------------------------------------------------------

      const samePersonalTempRecord =
        existing.entity === "personal" &&
        action.entity === "personal" &&
        existing.type === "POST" &&
        action.type === "PUT" &&
        existing.localId &&
        action.localId &&
        String(existing.localId) === String(action.localId) &&
        String(existing.localId).startsWith("personal_temp_");

      if (sameLocalOperation || sameOperationKey || samePersonalTempRecord) {
        foundExisting = true;

        console.log(
          "♻️ Aktualizuję istniejącą operację:",
          existing.operationKey || existing.localId,
        );

        // ------------------------------------------------------
        // Bardzo ważne:
        //
        // Jeżeli istniejący rekord jest POST-em TEMP,
        // NIE pozwalamy nowej operacji PUT zastąpić POST-a.
        //
        // POST musi pozostać POST-em do momentu uzyskania
        // prawdziwego ID z serwera.
        // ------------------------------------------------------

        const existingIsTempPost =
          existing.entity === "personal" &&
          existing.type === "POST" &&
          String(existing.localId || "").startsWith("personal_temp_");

        const actionIsPersonalPut =
          action.entity === "personal" && action.type === "PUT";

        if (existingIsTempPost && actionIsPersonalPut) {
          cursor.update({
            ...existing,

            // POST pozostaje POST-em.
            type: "POST",

            endpoint: existing.endpoint || "/personal/save-personal",

            // Najnowsze dane użytkownika.
            //
            // To jest najważniejsza zmiana:
            // payload z ostatniego PUT zastępuje stary payload POST-a.
            payload: action.payload || existing.payload,

            operationKey:
              existing.operationKey || `personal:create:${existing.localId}`,

            updatedAt: Date.now(),
            retryCount: 0,
            nextAttemptAt: 0,
            lastError: null,
          });

          console.log(
            "✅ TEMP PersonalData: zaktualizowano payload istniejącego POST-a najnowszymi danymi.",
            {
              localId: existing.localId,
              operationKey:
                existing.operationKey || `personal:create:${existing.localId}`,
            },
          );

          return;
        }

        // ------------------------------------------------------
        // Normalne aktualizowanie operacji.
        // ------------------------------------------------------

        cursor.update({
          ...existing,
          ...action,
          createdAt: existing.createdAt || action.createdAt || Date.now(),
          updatedAt: Date.now(),
          retryCount: 0,
          nextAttemptAt: 0,
          lastError: null,
        });

        return;
      }

      cursor.continue();
    };

    cursorRequest.onerror = (event) => {
      reject(event.target.error);
    };

    tx.oncomplete = () => {
      resolve(true);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

// ============================================================
// 12. POBRANIE CAŁEJ KOLEJKI
// ============================================================

export const getSyncQueue = async () => {
  try {
    const db = await initDB();

    if (!db.objectStoreNames.contains("sync_queue")) {
      return [];
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction("sync_queue", "readonly");
      const store = tx.objectStore("sync_queue");

      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd odczytu kolejki sync:", err);
    return [];
  }
};

// ============================================================
// 13. POBRANIE OCZEKUJĄCYCH OPERACJI
// ============================================================

export const getPendingFromDb = async () => {
  try {
    const db = await initDB();

    if (!db.objectStoreNames.contains("sync_queue")) {
      return [];
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction("sync_queue", "readonly");
      const store = tx.objectStore("sync_queue");

      const operations = [];

      const cursorRequest = store.openCursor();

      cursorRequest.onsuccess = (event) => {
        const cursor = event.target.result;

        if (cursor) {
          operations.push({
            id: cursor.key,
            ...cursor.value,
          });

          cursor.continue();
        } else {
          resolve(operations);
        }
      };

      cursorRequest.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd pobierania oczekujących operacji z IndexedDB:", err);

    return [];
  }
};

// ============================================================
// 17. AKTUALIZACJA OPERACJI W KOLEJCE
// ============================================================

export const updateSyncQueueItem = async (id, updates) => {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");

    const request = store.get(id);

    request.onsuccess = () => {
      const existing = request.result;

      if (!existing) {
        console.warn("⚠️ Nie znaleziono operacji w kolejce:", id);

        return;
      }

      store.put({
        ...existing,
        ...updates,
        updatedAt: Date.now(),
      });
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };

    tx.oncomplete = () => {
      resolve(true);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

// ============================================================
// 18. USUNIĘCIE JEDNEJ OPERACJI
// ============================================================

export const removeFromPendingDb = async (id) => {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");

    store.delete(id);

    tx.oncomplete = () => {
      resolve(true);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

// ============================================================
// 19. USUNIĘCIE WSZYSTKICH OPERACJI DLA KONKRETNEGO CV
// ============================================================

export const removeCVOperationsFromQueue = async (localId) => {
  if (!localId) {
    return false;
  }

  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");

    const cursorRequest = store.openCursor();

    cursorRequest.onsuccess = (event) => {
      const cursor = event.target.result;

      if (!cursor) {
        return;
      }

      const operation = cursor.value;

      if (
        operation.entity === "cv" &&
        operation.localId &&
        String(operation.localId) === String(localId)
      ) {
        console.log("🗑️ Usuwam starą operację CV z kolejki:", localId);

        cursor.delete();
      }

      cursor.continue();
    };

    cursorRequest.onerror = (event) => {
      reject(event.target.error);
    };

    tx.oncomplete = () => {
      resolve(true);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

// ============================================================
// 21. CZYSZCZENIE CAŁEJ KOLEJKI
// ============================================================

export const clearSyncQueue = async () => {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");

    store.clear();

    tx.oncomplete = () => {
      resolve(true);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };
  });
};
