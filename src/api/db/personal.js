import { initDB } from "./core";
import { getSyncQueue } from "./syncQueue";

// ============================================================
// 5. DANE PERSONALNE - CACHE LOKALNY
// ============================================================

export const cachePersonalData = async (data) => {
  try {
    const db = await initDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction("personal_data", "readwrite");

      const store = tx.objectStore("personal_data");

      const list = Array.isArray(data) ? data : [data];

      list.forEach((item, index) => {
        if (!item || typeof item !== "object") {
          return;
        }

        const generatedId =
          item.id || item._id || `personal_temp_${Date.now()}_${index}`;

        const normalizedItem = {
          ...item,
          id: generatedId,

          // Jeżeli zapis lokalny ma jawnie pending,
          // zachowujemy pending.
          //
          // Jeżeli nie podano statusu, rekord traktujemy
          // jako zsynchronizowany.
          syncStatus: item.syncStatus || "synced",
        };

        store.put(normalizedItem);
      });

      tx.oncomplete = () => {
        resolve(true);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd zapisu danych osobowych do IndexedDB:", err);

    return false;
  }
};

// ============================================================
// 6. CACHE DANYCH PERSONALNYCH Z SERWERA
// ============================================================
//
//
// BARDZO WAŻNE:
//
// GET z serwera NIE może robić:
//
//     store.clear();
//
// ponieważ mogłoby to usunąć:
//
// - personal_temp_* oczekujące na POST,
// - lokalne PUT-y,
// - lokalne zmiany wykonane offline.
//
// Dlatego synchronizujemy rekordy pojedynczo.
//
// Rekord z lokalną oczekującą operacją jest chroniony.
//
// ============================================================

export const cacheServerPersonalData = async (data) => {
  const db = await initDB();

  const rawList = Array.isArray(data) ? data : data ? [data] : [];

  const normalizedList = rawList
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const id = item.id || item._id;

      if (!id) {
        return null;
      }

      return {
        ...item,
        id,
        isOffline: false,
        syncStatus: "synced",
        updatedAt:
          item.updatedAt || item.updated_at || new Date().toISOString(),
      };
    })
    .filter(Boolean);

  // ----------------------------------------------------------
  // Najpierw pobieramy aktualną kolejkę.
  //
  // Rekord posiadający lokalną zmianę musi zostać ochroniony
  // przed nadpisaniem danymi z GET.
  // ----------------------------------------------------------

  const pendingOperations = await getSyncQueue();

  const protectedIds = new Set();

  for (const operation of pendingOperations) {
    if (operation?.entity !== "personal" || !operation?.localId) {
      continue;
    }

    const localId = String(operation.localId);

    // Nowy rekord utworzony offline.
    if (operation.type === "POST" && localId.startsWith("personal_temp_")) {
      protectedIds.add(localId);
    }

    // Istniejący rekord zmieniony offline.
    if (operation.type === "PUT") {
      protectedIds.add(localId);
    }
  }

  const serverIds = new Set(normalizedList.map((item) => String(item.id)));

  return new Promise((resolve, reject) => {
    const tx = db.transaction("personal_data", "readwrite");

    const store = tx.objectStore("personal_data");

    const getAllRequest = store.getAll();

    getAllRequest.onsuccess = () => {
      const localRecords = Array.isArray(getAllRequest.result)
        ? getAllRequest.result
        : [];

      // --------------------------------------------------------
      // Usuwamy tylko stare rekordy serwerowe,
      // których nie ma już na serwerze.
      //
      // NIE usuwamy rekordów chronionych lokalną zmianą.
      // --------------------------------------------------------

      for (const localRecord of localRecords) {
        if (!localRecord?.id) {
          continue;
        }

        const localId = String(localRecord.id);

        if (protectedIds.has(localId)) {
          continue;
        }

        if (!serverIds.has(localId)) {
          store.delete(localRecord.id);
        }
      }

      // --------------------------------------------------------
      // Zapisujemy rekordy z serwera.
      //
      // Jeżeli istnieje lokalna zmiana dla tego ID,
      // NIE nadpisujemy jej.
      // --------------------------------------------------------

      for (const serverRecord of normalizedList) {
        const serverId = String(serverRecord.id);

        if (protectedIds.has(serverId)) {
          continue;
        }

        store.put(serverRecord);
      }
    };

    getAllRequest.onerror = (event) => {
      reject(event.target.error);
    };

    tx.oncomplete = () => {
      resolve(normalizedList);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

// ============================================================
// 7. ODCZYT DANYCH PERSONALNYCH Z CACHE
// ============================================================

export const getCachedPersonalData = async () => {
  try {
    const db = await initDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction("personal_data", "readonly");

      const store = tx.objectStore("personal_data");

      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd odczytu danych personalnych z IndexedDB:", err);

    return [];
  }
};

// ============================================================
// 8. STATUS PIERWSZEJ SYNCHRONIZACJI PERSONAL DATA
// ============================================================

export const isPersonalDataInitialized = async (userId) => {
  if (!userId) {
    return false;
  }

  try {
    const db = await initDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction("personal_sync_meta", "readonly");

      const store = tx.objectStore("personal_sync_meta");

      const request = store.get(String(userId));

      request.onsuccess = () => {
        resolve(Boolean(request.result?.initialized));
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd sprawdzania inicjalizacji PersonalData:", err);

    return false;
  }
};

// ============================================================
// 9. OZNACZENIE PIERWSZEJ SYNCHRONIZACJI PERSONAL DATA
// ============================================================

export const markPersonalDataInitialized = async (userId) => {
  if (!userId) {
    return false;
  }

  try {
    const db = await initDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction("personal_sync_meta", "readwrite");

      const store = tx.objectStore("personal_sync_meta");

      store.put({
        userId: String(userId),
        initialized: true,
        initializedAt: new Date().toISOString(),
      });

      tx.oncomplete = () => {
        resolve(true);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd zapisu statusu inicjalizacji PersonalData:", err);

    return false;
  }
};

// ============================================================
// 15. USUWANIE OPERACJI PERSONAL DATA, KTÓRE NIE SĄ JUŻ POTRZEBNE
// ============================================================
//
// Funkcja jest wywoływana po:
//
// GET /personal/personal-data
//
// Jej zadaniem jest sprawdzenie istniejącej kolejki
// synchronizacji względem aktualnego stanu serwera.
//
// ZASADY:
//
// 1. POST PersonalData może być poprawny tylko dla:
//    personal_temp_*
//
// 2. Jeżeli TEMP POST ma e-mail, który już istnieje
//    na serwerze, oznacza to najprawdopodobniej:
//    - stary wpis z poprzedniej wersji aplikacji,
//    - rekord został już utworzony,
//    - albo POST został wykonany, ale kolejka nie została
//      poprawnie wyczyszczona.
//
//    Takiego POST-a NIE WYSYŁAMY ponownie.
//
// 3. PUT dla prawdziwego ID usuwamy z kolejki tylko wtedy,
//    gdy dane z kolejki są już zgodne z danymi serwera.
//
// 4. PUT z różnicami zostawiamy w kolejce,
//    ponieważ użytkownik rzeczywiście ma lokalną zmianę,
//    która może wymagać wysłania.
//
// 5. Funkcja NIE usuwa poprawnych, nowych TEMP rekordów,
//    które nie istnieją jeszcze na serwerze.
//
// ============================================================

export const removePersonalOperationsAlreadySynced = async (serverData) => {
  const db = await initDB();

  // ----------------------------------------------------------
  // Normalizacja odpowiedzi serwera do tablicy
  // ----------------------------------------------------------

  const rawList = Array.isArray(serverData)
    ? serverData
    : serverData
      ? [serverData]
      : [];

  // ----------------------------------------------------------
  // Pomocnicza normalizacja wartości
  // ----------------------------------------------------------

  const normalizeValue = (value) => {
    if (value === null || value === undefined) {
      return "";
    }

    return String(value).trim().toLowerCase();
  };

  // ----------------------------------------------------------
  // ID rekordów istniejących na serwerze
  // ----------------------------------------------------------

  const serverById = new Map();

  // ----------------------------------------------------------
  // E-maile rekordów istniejących na serwerze
  //
  // Jest to szczególnie ważne dla starych TEMP POST-ów.
  // ----------------------------------------------------------

  const serverEmails = new Set();

  for (const item of rawList) {
    if (!item || typeof item !== "object") {
      continue;
    }

    const serverId = item.id || item._id || null;

    if (serverId) {
      serverById.set(String(serverId), item);
    }

    const email = normalizeValue(item.email || item.emailAddress || "");

    if (email) {
      serverEmails.add(email);
    }
  }

  // ----------------------------------------------------------
  // Pola danych personalnych, które porównujemy
  // ----------------------------------------------------------

  const personalFields = ["firstName", "lastName", "email", "phone", "city"];

  // ----------------------------------------------------------
  // Pomocnicza funkcja pobierająca pole zarówno z camelCase,
  // jak i z ewentualnej wersji snake_case.
  // ----------------------------------------------------------

  const getPersonalField = (item, field) => {
    if (!item) {
      return "";
    }

    switch (field) {
      case "firstName":
        return item.firstName ?? item.first_name ?? "";

      case "lastName":
        return item.lastName ?? item.last_name ?? "";

      case "email":
        return item.email ?? item.emailAddress ?? "";

      case "phone":
        return item.phone ?? "";

      case "city":
        return item.city ?? "";

      default:
        return item[field] ?? "";
    }
  };

  // ----------------------------------------------------------
  // Porównanie danych lokalnych z serwerowymi
  // ----------------------------------------------------------

  const arePersonalDataEqual = (localData, serverItem) => {
    if (!localData || !serverItem) {
      return false;
    }

    return personalFields.every((field) => {
      const localValue = normalizeValue(getPersonalField(localData, field));

      const serverValue = normalizeValue(getPersonalField(serverItem, field));

      return localValue === serverValue;
    });
  };

  // ==========================================================
  // PRZETWARZANIE KOLEJKI
  // ==========================================================

  return new Promise((resolve, reject) => {
    const tx = db.transaction("sync_queue", "readwrite");

    const store = tx.objectStore("sync_queue");

    const cursorRequest = store.openCursor();

    cursorRequest.onsuccess = (event) => {
      const cursor = event.target.result;

      // --------------------------------------------------
      // Koniec kolejki
      // --------------------------------------------------

      if (!cursor) {
        return;
      }

      const operation = cursor.value;

      // --------------------------------------------------
      // Interesują nas wyłącznie PersonalData
      // --------------------------------------------------

      if (operation?.entity !== "personal") {
        cursor.continue();
        return;
      }

      const localId = String(operation?.localId || "");

      // ==================================================
      // POST PERSONAL DATA
      // ==================================================

      if (operation.type === "POST") {
        // ------------------------------------------------
        // POST z prawdziwym ID jest zawsze błędny.
        //
        // POST służy tylko do tworzenia nowego rekordu.
        // ------------------------------------------------

        if (!localId.startsWith("personal_temp_")) {
          console.warn("🧹 Usuwam nieprawidłowy POST PersonalData:", {
            queueId: cursor.key,
            localId,
            operationKey: operation.operationKey,
          });

          cursor.delete();
          cursor.continue();
          return;
        }

        // ------------------------------------------------
        // TEMP POST może być prawidłowy.
        //
        // Ale zanim go zostawimy, sprawdzamy e-mail.
        // ------------------------------------------------

        const operationEmail = normalizeValue(
          operation?.payload?.email || operation?.payload?.emailAddress || "",
        );

        // ------------------------------------------------
        // Jeżeli e-mail już istnieje na serwerze,
        // NIE wysyłamy ponownie POST.
        //
        // To usuwa właśnie stare TEMP POST-y,
        // które powodowały lawinę requestów po logowaniu.
        // ------------------------------------------------

        if (operationEmail && serverEmails.has(operationEmail)) {
          console.warn(
            "🧹 Usuwam TEMP POST, którego e-mail już istnieje na serwerze:",
            {
              queueId: cursor.key,
              localId,
              email: operationEmail,
              operationKey: operation.operationKey,
            },
          );

          cursor.delete();
        }

        // ------------------------------------------------
        // Jeżeli e-mail nie istnieje na serwerze,
        // zostawiamy POST.
        //
        // Jest to prawdopodobnie rzeczywiście nowy
        // rekord utworzony offline.
        // ------------------------------------------------

        cursor.continue();
        return;
      }

      // ==================================================
      // PUT PERSONAL DATA
      // ==================================================

      if (operation.type === "PUT") {
        // ------------------------------------------------
        // Jeżeli rekord o tym ID nie istnieje na serwerze,
        // NIE usuwamy PUT-a.
        //
        // Może to oznaczać np.:
        // - oczekujący nowy rekord,
        // - chwilową niespójność danych,
        // - rekord usunięty dopiero po stronie serwera.
        // ------------------------------------------------

        const serverItem = serverById.get(localId);

        if (!serverItem) {
          cursor.continue();
          return;
        }

        // ------------------------------------------------
        // Porównujemy payload PUT z aktualnym rekordem
        // na serwerze.
        // ------------------------------------------------

        const isAlreadySynced = arePersonalDataEqual(
          operation?.payload || {},
          serverItem,
        );

        // ------------------------------------------------
        // Jeżeli dane są identyczne:
        //
        // PUT nie jest już potrzebny.
        // ------------------------------------------------

        if (isAlreadySynced) {
          console.log("🧹 Usuwam zsynchronizowany PUT PersonalData:", {
            queueId: cursor.key,
            localId,
            operationKey: operation.operationKey,
          });

          cursor.delete();
          cursor.continue();
          return;
        }

        // ------------------------------------------------
        // Dane różnią się.
        //
        // Zostawiamy PUT w kolejce.
        // ------------------------------------------------

        console.log(
          "📝 PUT PersonalData pozostaje w kolejce — dane lokalne różnią się od serwera:",
          {
            queueId: cursor.key,
            localId,
            operationKey: operation.operationKey,
          },
        );

        cursor.continue();
        return;
      }

      // ==================================================
      // POZOSTAŁE TYPY OPERACJI
      // ==================================================
      //
      // DELETE itd. zostawiamy bez zmian.
      // Ich obsługą zajmuje się właściwa synchronizacja.
      //
      // ==================================================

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
// 16. USUNIĘCIE NIEPRAWIDŁOWYCH POST PERSONAL DATA
// ============================================================
//
// Prawidłowy POST PersonalData musi mieć:
//
//     personal_temp_*
//
// Stare POST-y z prawdziwym ID usuwamy.
//
// ============================================================

export const removeInvalidPersonalPostOperations = async () => {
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

      const isPersonalPost =
        operation?.entity === "personal" && operation?.type === "POST";

      const localId = String(operation?.localId || "");

      const isValidTempPost = localId.startsWith("personal_temp_");

      if (isPersonalPost && !isValidTempPost) {
        console.warn("🧹 Usuwam nieprawidłowy POST PersonalData z kolejki:", {
          queueId: cursor.key,
          localId,
          operationKey: operation?.operationKey,
        });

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
// 20. USUNIĘCIE WSZYSTKICH OPERACJI PERSONAL DLA KONKRETNEGO ID
// ============================================================
//
// Używane PO UDANYM zapisie online.
//
// Ta funkcja nie służy do reconciliacji GET.
//
// Jeżeli online POST/PUT zakończył się sukcesem,
// usuwamy pozostałe stare operacje dla tego ID.
//
// ============================================================

export const removePersonalOperationsFromQueue = async (localId) => {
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

      const isPersonalOperation =
        operation?.entity === "personal" &&
        operation?.localId &&
        String(operation.localId) === String(localId);

      if (isPersonalOperation) {
        console.log("🧹 Usuwam operację PersonalData z kolejki:", {
          queueId: cursor.key,
          localId,
          type: operation.type,
        });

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
// 26. USUWANIE DANYCH PERSONALNYCH Z INDEXEDDB
// ============================================================

export const deletePersonalDataFromDb = async (id) => {
  if (!id) {
    return false;
  }

  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("personal_data", "readwrite");

    const store = tx.objectStore("personal_data");

    store.delete(id);

    tx.oncomplete = () => {
      resolve(true);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };
  });
};
