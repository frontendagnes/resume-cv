// ============================================================
// PUBLICZNY PUNKT WEJŚCIA DLA INDEXEDDB
// ============================================================

// ============================================================
// CORE
// ============================================================

export { initDB } from "./core";

// ============================================================
// CV
// ============================================================

export {
  cacheCVList,
  getCachedCVList,
  saveCVToDb,
  getCVFromDb,
  deleteCVFromDb,
} from "./cv";

// ============================================================
// GALERIA
// ============================================================

export {
  cacheGalleryImages,
  getCachedGalleryImages,
  cacheGalleryBlob,
  getCachedGalleryBlob,
} from "./gallery";

// ============================================================
// DANE PERSONALNE
// ============================================================

export {
  cachePersonalData,
  cacheServerPersonalData,
  getCachedPersonalData,
  isPersonalDataInitialized,
  markPersonalDataInitialized,
  removePersonalOperationsAlreadySynced,
  removeInvalidPersonalPostOperations,
  removePersonalOperationsFromQueue,
  deletePersonalDataFromDb,
} from "./personal";

// ============================================================
// KOLEJKA SYNCHRONIZACJI
// ============================================================

export {
  addToSyncQueue,
  getSyncQueue,
  getPendingFromDb,
  updateSyncQueueItem,
  removeFromPendingDb,
  removeCVOperationsFromQueue,
  clearSyncQueue,
  normalizeCVSaveOperationsInQueue,
  removeCVQueueOperationIfUnchanged,
} from "./syncQueue";
