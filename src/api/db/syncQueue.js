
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

// ============================================================
// NORMALIZACJA OPERACJI ZAPISU CV
// ============================================================
//
// Stare wersje aplikacji mogły zapisać CV jako PUT /save-cv/:id.
//
// Backend obsługuje zapis i aktualizację przez POST /save-cv.
//
// Przed synchronizacją zostawiamy jedną, najnowszą operację
// na CV.
//

export const normalizeCVSaveOperationsInQueue = async () => {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");
    const request = store.openCursor();
    const groups = new Map();

    request.onsuccess = (event) => {
      const cursor = event.target.result;

      if (cursor) {
        const operation = cursor.value;

        if (
          operation?.entity === "cv" &&
          ["POST", "PUT"].includes(operation.type) &&
          operation.localId
        ) {
          const key = String(operation.localId);
          const entries = groups.get(key) || [];

          entries.push({
            id: cursor.key,
            operation,
          });

          groups.set(key, entries);
        }

        cursor.continue();
        return;
      }

      for (const [localId, entries] of groups.entries()) {
        if (!entries.length) continue;

        entries.sort((a, b) => {
          const aUpdated =
            new Date(
              a.operation.updatedAt || a.operation.createdAt || 0,
            ).getTime() || 0;

          const bUpdated =
            new Date(
              b.operation.updatedAt || b.operation.createdAt || 0,
            ).getTime() || 0;

          return aUpdated - bUpdated || Number(a.id) - Number(b.id);
        });

        const latestEntry = entries[entries.length - 1];
        const latest = latestEntry.operation;

        const isTemporary = localId.startsWith("temp_");

        const payload = {
          ...(latest.payload || {}),
        };

        if (isTemporary) {
          delete payload.id;
        } else {
          payload.id = localId;
        }

        const createdAtValues = entries
          .map(({ operation }) => operation.createdAt)
          .filter(Boolean);

        const earliestCreatedAt = createdAtValues.length
          ? createdAtValues.reduce((earliest, value) =>
              new Date(value).getTime() < new Date(earliest).getTime()
                ? value
                : earliest,
            )
          : Date.now();

        store.put(
          {
            ...latest,
            type: "POST",
            endpoint: "/save-cv",
            payload,
            entity: "cv",
            localId,
            operationKey: latest.operationKey || `cv:${localId}`,
            createdAt: earliestCreatedAt,
            updatedAt: latest.updatedAt || Date.now(),
          },
          latestEntry.id,
        );

        for (const entry of entries) {
          if (entry.id !== latestEntry.id) {
            store.delete(entry.id);
          }
        }
      }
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
// USUWANIE OPERACJI CV TYLKO JEŚLI NIE ZOSTAŁA ZMIENIONA
// ============================================================
//
// Usuwa CV z kolejki tylko wtedy, gdy wpis nie został zmieniony
// od momentu rozpoczęcia żądania do serwera.
//

export const removeCVQueueOperationIfUnchanged = async (
  id,
  expectedUpdatedAt,
) => {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");
    const request = store.get(id);

    request.onsuccess = () => {
      const current = request.result;

      if (!current || current.entity !== "cv") {
        resolve(false);
        return;
      }

      if (current.updatedAt !== expectedUpdatedAt) {
        resolve(false);
        return;
      }

      store.delete(id);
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
// DODAWANIE OPERACJI DO KOLEJKI
// ============================================================

export const addToSyncQueue = async (action) => {
  if (!action || typeof action !== "object") {
    throw new Error("Brak operacji synchronizacji.");
  }

  // ----------------------------------------------------------
  // Normalizacja starych operacji CV.
  //
  // PersonalData nie przechodzi przez tę funkcję.
  // ----------------------------------------------------------

  if (action.entity === "cv" && ["POST", "PUT"].includes(action.type)) {
    await normalizeCVSaveOperationsInQueue();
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
      // Dopasowanie operacji CV POST/PUT.
      // --------------------------------------------------------

      const sameCVSaveOperation =
        existing.entity === "cv" &&
        action.entity === "cv" &&
        ["POST", "PUT"].includes(existing.type) &&
        ["POST", "PUT"].includes(action.type) &&
        existing.localId &&
        action.localId &&
        String(existing.localId) === String(action.localId);

      // --------------------------------------------------------
      // Dopasowanie po entity + type + localId.
      // --------------------------------------------------------

      const sameLocalOperation =
        existing.entity === action.entity &&
        existing.type === action.type &&
        existing.localId &&
        action.localId &&
        String(existing.localId) === String(action.localId);

      // --------------------------------------------------------
      // Dopasowanie po operationKey.
      // --------------------------------------------------------

      const sameOperationKey =
        existing.operationKey &&
        action.operationKey &&
        existing.operationKey === action.operationKey;

      // --------------------------------------------------------
      // Dopasowanie PersonalData TEMP.
      //
      // Jeżeli istnieje:
      //
      // personal + POST + personal_temp_xxx
      //
      // a nowa operacja jest:
      //
      // personal + PUT + personal_temp_xxx
      //
      // to traktujemy je jako operację tego samego rekordu.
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

      if (
        sameCVSaveOperation ||
        sameLocalOperation ||
        sameOperationKey ||
        samePersonalTempRecord
      ) {
        foundExisting = true;

        console.log(
          "♻️ Aktualizuję istniejącą operację:",
          existing.operationKey || existing.localId,
        );

        // ------------------------------------------------------
        // PersonalData TEMP:
        //
        // Jeżeli istniejący rekord jest POST-em TEMP,
        // NIE pozwalamy nowej operacji PUT zastąpić POST-a.
        //
        // POST pozostaje POST-em do momentu uzyskania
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
            // Payload z ostatniego PUT zastępuje
            // stary payload POST-a.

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
        // Aktualizacja operacji CV.
        //
        // Wszystkie zapisy CV trafiają przez POST /save-cv.
        // ------------------------------------------------------

        if (action.entity === "cv" && ["POST", "PUT"].includes(action.type)) {
          const localId = String(action.localId || existing.localId || "");

          const isTemporary = localId.startsWith("temp_");

          const payload = {
            ...(action.payload || {}),
          };

          if (isTemporary) {
            delete payload.id;
          } else if (localId) {
            payload.id = localId;
          }

          cursor.update({
            ...existing,
            ...action,
            type: "POST",
            endpoint: "/save-cv",
            payload,
            createdAt: existing.createdAt || action.createdAt || Date.now(),
            updatedAt: Date.now(),
            retryCount: 0,
            nextAttemptAt: 0,
            lastError: null,
          });

          return;
        }

        // ------------------------------------------------------
        // Normalne aktualizowanie pozostałych operacji.
        //
        // Zachowana dotychczasowa obsługa PersonalData.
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
