//gallery.js

import { initDB } from "./core";

// ============================================================
// 10. GALERIA
// ============================================================

// ============================================================
// POMOCNICZE: NORMALIZACJA ID ZDJĘCIA
// ============================================================

const normalizeImageId = (id) => {
  if (id === null || typeof id === "undefined" || id === "") {
    return null;
  }

  return String(id);
};

// ============================================================
// POMOCNICZE: ODCZYT WSZYSTKICH REKORDÓW ZE STORE
// ============================================================

const getAllFromStore = async (storeName) => {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result || []);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };

    tx.onerror = (event) => {
      reject(event.target.error);
    };

    tx.onabort = (event) => {
      reject(
        event.target.error ||
          new Error("Transakcja IndexedDB została przerwana."),
      );
    };
  });
};

// ============================================================
// POMOCNICZE: SPRAWDZANIE, CZY ZDJĘCIE ZOSTAŁO USUNIĘTE
// ============================================================

// Funkcja jest asynchroniczna, ponieważ odczytuje trwały
// rejestr usuniętych zdjęć z IndexedDB.

// ============================================================
// POMOCNICZE: SPRAWDZANIE, CZY ZDJĘCIE ZOSTAŁO USUNIĘTE
// ============================================================

// Funkcja jest asynchroniczna, ponieważ odczytuje trwały
// rejestr usuniętych zdjęć z IndexedDB.

export const isGalleryImageDeleted = async (id) => {
  const normalizedId = normalizeImageId(id);

  if (!normalizedId) {
    return false;
  }

  try {
    const db = await initDB();

    return await new Promise((resolve, reject) => {
      const tx = db.transaction("gallery_deleted", "readonly");
      const store = tx.objectStore("gallery_deleted");
      const request = store.get(normalizedId);

      request.onsuccess = () => {
        resolve(Boolean(request.result));
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onabort = (event) => {
        reject(
          event.target.error ||
            new Error("Odczyt rejestru usuniętych zdjęć został przerwany."),
        );
      };
    });
  } catch (err) {
    console.error("Błąd sprawdzania usunięcia zdjęcia:", err);

    // Nie możemy potwierdzić statusu zdjęcia.
    // Przerywamy operację zamiast ryzykować jego przywrócenie.
    throw err;
  }
};

// ============================================================
// POMOCNICZE: SPRAWDZANIE DOMYŚLNEGO ZDJĘCIA
// ============================================================

const isDefaultImage = (id) => {
  try {
    if (typeof window === "undefined") {
      // Nie usuwamy Bloba, jeśli nie możemy sprawdzić preferencji.
      return true;
    }

    const cachedPreferences = localStorage.getItem("cached_preferences");

    if (!cachedPreferences) {
      return false;
    }

    const preferences = JSON.parse(cachedPreferences);

    const defaultImageId =
      preferences.default_image_id ?? preferences.defaultImageId ?? null;

    return normalizeImageId(defaultImageId) === normalizeImageId(id);
  } catch (err) {
    console.error("Błąd odczytu domyślnego zdjęcia z preferencji:", err);

    // Bezpieczniej zachować Blob.
    return true;
  }
};

// ============================================================
// POMOCNICZE: SPRAWDZANIE, CZY ZDJĘCIE JEST UŻYWANE W CV
// ============================================================

export const isGalleryImageUsedInCV = async (id) => {
  try {
    const normalizedId = normalizeImageId(id);

    if (!normalizedId) {
      return false;
    }

    // Odczyt bezpośrednio z IndexedDB.
    // Nie korzystamy z getCachedCVList(), ponieważ ta funkcja
    // może zwrócić pustą tablicę również po błędzie odczytu.

    const cvs = await getAllFromStore("cv_list");

    return cvs.some((cv) => {
      const selectedImageId = normalizeImageId(cv?.selectedImage?.id);

      return selectedImageId === normalizedId;
    });
  } catch (err) {
    console.error("Błąd sprawdzania wykorzystania zdjęcia w CV:", err);

    // Nie można potwierdzić braku referencji.
    // Zachowujemy Blob.
    return true;
  }
};

// ============================================================
// POMOCNICZE: SPRAWDZANIE, CZY ZDJĘCIE JEST W GALERII
// ============================================================

export const isGalleryImageInGallery = async (id) => {
  try {
    const normalizedId = normalizeImageId(id);

    if (!normalizedId) {
      return false;
    }

    // Odczyt bezpośredni, aby błąd nie został zamieniony
    // przez getCachedGalleryImages() na pustą tablicę.

    const images = await getAllFromStore("gallery_images");

    return images.some(
      (image) => normalizeImageId(image?.id || image?._id) === normalizedId,
    );
  } catch (err) {
    console.error("Błąd sprawdzania obecności zdjęcia w galerii:", err);

    // Przy błędzie zachowujemy Blob.
    return true;
  }
};

// ============================================================
// POMOCNICZE: SPRAWDZANIE WSZYSTKICH REFERENCJI DO ZDJĘCIA
// ============================================================

export const isGalleryImageReferenced = async (id) => {
  const normalizedId = normalizeImageId(id);

  if (!normalizedId) {
    return false;
  }

  const [inGallery, inCV] = await Promise.all([
    isGalleryImageInGallery(normalizedId),
    isGalleryImageUsedInCV(normalizedId),
  ]);

  const isDefault = isDefaultImage(normalizedId);

  return inGallery || inCV || isDefault;
};

// ============================================================
// ZAPIS METADANYCH ZDJĘĆ
// ============================================================

export const cacheGalleryImages = async (images) => {
  try {
    const db = await initDB();

    return await new Promise((resolve, reject) => {
      // Oba magazyny są w jednej transakcji.
      // Dzięki temu odświeżenie galerii nie przywróci
      // zdjęcia oznaczonego jako usunięte.

      const tx = db.transaction(
        ["gallery_images", "gallery_deleted"],
        "readwrite",
      );

      const imageStore = tx.objectStore("gallery_images");
      const deletedStore = tx.objectStore("gallery_deleted");

      const list = Array.isArray(images) ? images : images ? [images] : [];

      imageStore.clear();

      const deletedRequest = deletedStore.getAll();

      deletedRequest.onsuccess = () => {
        const deletedIds = new Set(
          (deletedRequest.result || []).map((item) =>
            normalizeImageId(item.id),
          ),
        );

        list.forEach((img, idx) => {
          if (!img || typeof img !== "object") {
            return;
          }

          const imageId = img.id ?? img._id ?? `img_${idx}`;
          const normalizedId = normalizeImageId(imageId);

          if (!normalizedId) {
            return;
          }

          // Nie przywracamy metadanych zdjęcia,
          // które zostało wcześniej usunięte.

          if (deletedIds.has(normalizedId)) {
            return;
          }

          const item = {
            ...img,
            id: imageId,
          };

          imageStore.put(item);
        });
      };

      deletedRequest.onerror = (event) => {
        reject(event.target.error);
      };

      tx.oncomplete = () => {
        resolve(true);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onabort = (event) => {
        reject(
          event.target.error ||
            new Error("Transakcja zapisu galerii została przerwana."),
        );
      };
    });
  } catch (err) {
    console.error("Błąd zapisu galerii do IndexedDB:", err);

    return false;
  }
};

// ============================================================
// ODCZYT METADANYCH ZDJĘĆ
// ============================================================

export const getCachedGalleryImages = async () => {
  try {
    const db = await initDB();

    return await new Promise((resolve, reject) => {
      const tx = db.transaction(
        ["gallery_images", "gallery_deleted"],
        "readonly",
      );

      const imageStore = tx.objectStore("gallery_images");
      const deletedStore = tx.objectStore("gallery_deleted");

      const imagesRequest = imageStore.getAll();
      const deletedRequest = deletedStore.getAll();

      let images = null;
      let deletedIds = null;

      const finish = () => {
        if (images === null || deletedIds === null) {
          return;
        }

        const deletedSet = new Set(
          deletedIds.map((item) => normalizeImageId(item.id)),
        );

        const filteredImages = images.filter((image) => {
          const id = normalizeImageId(image?.id || image?._id);

          return !id || !deletedSet.has(id);
        });

        resolve(filteredImages);
      };

      imagesRequest.onsuccess = () => {
        images = imagesRequest.result || [];
        finish();
      };

      deletedRequest.onsuccess = () => {
        deletedIds = deletedRequest.result || [];
        finish();
      };

      imagesRequest.onerror = (event) => {
        reject(event.target.error);
      };

      deletedRequest.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };
    });
  } catch (err) {
    console.error("Błąd odczytu galerii z IndexedDB:", err);

    return [];
  }
};

// ============================================================
// ZAPIS PLIKU ZDJĘCIA JAKO BLOB
// ============================================================

export const cacheGalleryBlob = async (id, blob) => {
  try {
    const normalizedId = normalizeImageId(id);

    if (!normalizedId || !(blob instanceof Blob)) {
      return false;
    }

    const db = await initDB();

    return await new Promise((resolve, reject) => {
      const tx = db.transaction(
        ["gallery_deleted", "gallery_blobs"],
        "readwrite",
      );

      const deletedStore = tx.objectStore("gallery_deleted");
      const blobStore = tx.objectStore("gallery_blobs");

      const deletedRequest = deletedStore.get(normalizedId);

      let saved = false;

      deletedRequest.onsuccess = () => {
        // Zdjęcie zostało usunięte.
        // Nie pozwalamy na ponowne zapisanie jego Bloba.
        if (deletedRequest.result) {
          return;
        }

        blobStore.put({
          id: normalizedId,
          blob,
          size: blob.size,
          type: blob.type,
          cachedAt: new Date().toISOString(),
        });

        saved = true;
      };

      deletedRequest.onerror = (event) => {
        reject(event.target.error);
      };

      tx.oncomplete = () => {
        resolve(saved);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onabort = (event) => {
        reject(
          event.target.error ||
            new Error("Transakcja zapisu Bloba została przerwana."),
        );
      };
    });
  } catch (err) {
    console.error("Błąd zapisu pliku zdjęcia do IndexedDB:", err);

    return false;
  }
};

// export const cacheGalleryBlob = async (id, blob) => {
//   try {
//     const normalizedId = normalizeImageId(id);

//     if (!normalizedId || !(blob instanceof Blob)) {
//       return false;
//     }

//     const db = await initDB();

//     return await new Promise((resolve, reject) => {
//       // Sprawdzamy rejestr usuniętych zdjęć oraz referencje
//       // w tej samej transakcji, w której zapisujemy Bloba.
//       //
//       // Dzięki temu usunięcie zdjęcia nie może zostać
//       // przeoczone pomiędzy sprawdzeniem a zapisem.

//       const tx = db.transaction(
//         ["gallery_deleted", "gallery_blobs", "gallery_images", "cv_list"],
//         "readwrite",
//       );

//       const deletedStore = tx.objectStore("gallery_deleted");
//       const blobStore = tx.objectStore("gallery_blobs");
//       const imageStore = tx.objectStore("gallery_images");
//       const cvStore = tx.objectStore("cv_list");

//       const deletedRequest = deletedStore.get(normalizedId);
//       const imagesRequest = imageStore.getAll();
//       const cvsRequest = cvStore.getAll();

//       let deletedRecord;
//       let images = null;
//       let cvs = null;
//       let finished = false;

//       const trySave = () => {
//         if (
//           finished ||
//           deletedRecord === undefined ||
//           images === null ||
//           cvs === null
//         ) {
//           return;
//         }

//         finished = true;

//         const isDeleted = Boolean(deletedRecord);

//         const isInGallery = images.some(
//           (image) => normalizeImageId(image?.id || image?._id) === normalizedId,
//         );

//         const isUsedInCV = cvs.some(
//           (cv) => normalizeImageId(cv?.selectedImage?.id) === normalizedId,
//         );

//         const isDefault = isDefaultImage(normalizedId);

//         // Zdjęcie usunięte z galerii może zachować Blob,
//         // jeśli nadal jest wykorzystywane przez CV
//         // lub ustawienia domyślne.

//         if (isDeleted && !isInGallery && !isUsedInCV && !isDefault) {
//           resolve(false);
//           return;
//         }

//         blobStore.put({
//           id: normalizedId,
//           blob,
//           size: blob.size,
//           type: blob.type,
//           cachedAt: new Date().toISOString(),
//         });
//       };

//       deletedRequest.onsuccess = () => {
//         deletedRecord = deletedRequest.result || null;
//         trySave();
//       };

//       imagesRequest.onsuccess = () => {
//         images = imagesRequest.result || [];
//         trySave();
//       };

//       cvsRequest.onsuccess = () => {
//         cvs = cvsRequest.result || [];
//         trySave();
//       };

//       deletedRequest.onerror = (event) => {
//         reject(event.target.error);
//       };

//       imagesRequest.onerror = (event) => {
//         reject(event.target.error);
//       };

//       cvsRequest.onerror = (event) => {
//         reject(event.target.error);
//       };

//       tx.oncomplete = () => {
//         // Jeśli zapis został pominięty, wynik pozostaje false.
//         // Jeśli blobStore.put został wykonany, zapis się powiódł.
//         resolve(!!finished);
//       };

//       tx.onerror = (event) => {
//         reject(event.target.error);
//       };

//       tx.onabort = (event) => {
//         reject(
//           event.target.error ||
//             new Error("Transakcja zapisu Bloba została przerwana."),
//         );
//       };
//     });
//   } catch (err) {
//     console.error("Błąd zapisu pliku zdjęcia do IndexedDB:", err);

//     return false;
//   }
// };

// ============================================================
// ODCZYT PLIKU ZDJĘCIA Z INDEXEDDB
// ============================================================

export const getCachedGalleryBlob = async (id) => {
  try {
    const normalizedId = normalizeImageId(id);

    if (!normalizedId) {
      return null;
    }

    const db = await initDB();

    return await new Promise((resolve, reject) => {
      const tx = db.transaction(
        ["gallery_deleted", "gallery_blobs"],
        "readonly",
      );

      const deletedStore = tx.objectStore("gallery_deleted");
      const blobStore = tx.objectStore("gallery_blobs");

      const deletedRequest = deletedStore.get(normalizedId);

      let result = null;

      deletedRequest.onsuccess = () => {
        if (deletedRequest.result) {
          return;
        }

        const blobRequest = blobStore.get(normalizedId);

        blobRequest.onsuccess = () => {
          result = blobRequest.result?.blob || null;
        };

        blobRequest.onerror = (event) => {
          reject(event.target.error);
        };
      };

      deletedRequest.onerror = (event) => {
        reject(event.target.error);
      };

      tx.oncomplete = () => {
        resolve(result);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onabort = (event) => {
        reject(
          event.target.error || new Error("Odczyt Bloba został przerwany."),
        );
      };
    });
  } catch (err) {
    console.error("Błąd odczytu pliku zdjęcia z IndexedDB:", err);

    return null;
  }
};

// export const getCachedGalleryBlob = async (id) => {
//   try {
//     const normalizedId = normalizeImageId(id);

//     if (!normalizedId) {
//       return null;
//     }

//     const db = await initDB();

//     return await new Promise((resolve, reject) => {
//       const tx = db.transaction("gallery_blobs", "readonly");
//       const store = tx.objectStore("gallery_blobs");
//       const request = store.get(normalizedId);

//       request.onsuccess = () => {
//         resolve(request.result?.blob || null);
//       };

//       request.onerror = (event) => {
//         reject(event.target.error);
//       };

//       tx.onerror = (event) => {
//         reject(event.target.error);
//       };
//     });
//   } catch (err) {
//     console.error("Błąd odczytu pliku zdjęcia z IndexedDB:", err);

//     return null;
//   }
// };

// ============================================================
// USUWANIE BLOB Z INDEXEDDB
// ============================================================

export const deleteCachedGalleryBlob = async (id) => {
  try {
    const normalizedId = normalizeImageId(id);

    if (!normalizedId) {
      return false;
    }

    const db = await initDB();

    return await new Promise((resolve, reject) => {
      const tx = db.transaction("gallery_blobs", "readwrite");
      const store = tx.objectStore("gallery_blobs");

      // Usuwamy Blob zapisany pod kluczem tekstowym.
      store.delete(normalizedId);

      // Usuwamy również starszy zapis pod kluczem liczbowym.
      if (/^\d+$/.test(normalizedId)) {
        store.delete(Number(normalizedId));
      }

      tx.oncomplete = () => resolve(true);

      tx.onerror = (event) => reject(event.target.error);

      tx.onabort = (event) => {
        reject(
          event.target.error ||
            new Error("Transakcja usuwania Bloba została przerwana."),
        );
      };
    });
  } catch (err) {
    console.error("Błąd usuwania pliku zdjęcia z IndexedDB:", err);

    return false;
  }
};
// ============================================================
// USUWANIE BLOB, JEŚLI NIE MA JUŻ ŻADNYCH REFERENCJI
// ============================================================

export const cleanupGalleryBlobIfUnused = async (id) => {
  try {
    const normalizedId = normalizeImageId(id);

    if (!normalizedId) {
      return false;
    }

    const db = await initDB();

    return await new Promise((resolve, reject) => {
      // Sprawdzamy referencje i usuwamy Bloba w jednej
      // transakcji, aby ograniczyć ryzyko usunięcia zdjęcia,
      // które w tym samym czasie zostaje przypisane do CV.

      const tx = db.transaction(
        ["gallery_images", "cv_list", "gallery_blobs"],
        "readwrite",
      );

      const imageStore = tx.objectStore("gallery_images");
      const cvStore = tx.objectStore("cv_list");
      const blobStore = tx.objectStore("gallery_blobs");

      const imagesRequest = imageStore.getAll();
      const cvsRequest = cvStore.getAll();

      let images = null;
      let cvs = null;
      let finished = false;

      const tryCleanup = () => {
        if (finished || images === null || cvs === null) {
          return;
        }

        finished = true;

        const inGallery = images.some(
          (image) => normalizeImageId(image?.id || image?._id) === normalizedId,
        );

        const inCV = cvs.some(
          (cv) => normalizeImageId(cv?.selectedImage?.id) === normalizedId,
        );

        const isDefault = isDefaultImage(normalizedId);

        if (inGallery || inCV || isDefault) {
          console.log(
            `🖼️ Blob zdjęcia ${normalizedId} pozostaje w IndexedDB — istnieje aktywne odwołanie.`,
          );

          resolve(false);
          return;
        }

        blobStore.delete(normalizedId);

        console.log(
          `🗑️ Blob zdjęcia ${normalizedId} usunięty — brak aktywnych odwołań.`,
        );
      };

      imagesRequest.onsuccess = () => {
        images = imagesRequest.result || [];
        tryCleanup();
      };

      cvsRequest.onsuccess = () => {
        cvs = cvsRequest.result || [];
        tryCleanup();
      };

      imagesRequest.onerror = (event) => {
        reject(event.target.error);
      };

      cvsRequest.onerror = (event) => {
        reject(event.target.error);
      };

      tx.oncomplete = () => {
        resolve(finished);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onabort = (event) => {
        reject(
          event.target.error ||
            new Error("Transakcja czyszczenia Bloba została przerwana."),
        );
      };
    });
  } catch (err) {
    console.error("Błąd sprawdzania możliwości usunięcia Blob:", err);

    return false;
  }
};
// ============================================================
// USUWANIE METADANYCH ZDJĘCIA Z GALERII
// ============================================================

export const deleteGalleryImageMetadata = async (id) => {
  try {
    const normalizedId = normalizeImageId(id);

    if (!normalizedId) {
      return false;
    }

    const db = await initDB();

    return await new Promise((resolve, reject) => {
      const tx = db.transaction(
        ["gallery_images", "gallery_deleted", "gallery_blobs"],
        "readwrite",
      );

      const imageStore = tx.objectStore("gallery_images");
      const deletedStore = tx.objectStore("gallery_deleted");
      const blobStore = tx.objectStore("gallery_blobs");

      // Usuwamy metadane pod kluczem tekstowym.
      imageStore.delete(normalizedId);

      // Usuwamy również starsze metadane pod kluczem liczbowym.
      if (/^\d+$/.test(normalizedId)) {
        imageStore.delete(Number(normalizedId));
      }

      // Bezwarunkowo usuwamy Blob pod kluczem tekstowym.
      blobStore.delete(normalizedId);

      // Usuwamy również Blob zapisany pod kluczem liczbowym.
      if (/^\d+$/.test(normalizedId)) {
        blobStore.delete(Number(normalizedId));
      }

      // Zapisujemy trwałe oznaczenie usunięcia.
      deletedStore.put({
        id: normalizedId,
        deletedAt: new Date().toISOString(),
      });

      tx.oncomplete = () => {
        resolve(true);
      };

      tx.onerror = (event) => {
        reject(event.target.error);
      };

      tx.onabort = (event) => {
        reject(
          event.target.error ||
            new Error("Transakcja usuwania zdjęcia została przerwana."),
        );
      };
    });
  } catch (err) {
    console.error("Błąd usuwania metadanych zdjęcia z galerii:", err);

    return false;
  }
};