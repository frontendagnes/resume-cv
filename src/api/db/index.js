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
  deleteCVFromDb,
  getCachedCVList,
  getCVFromDb,
  saveCVToDb
} from "./cv";

// ============================================================
// GALERIA
// ============================================================

export {
  cacheGalleryBlob,
  cacheGalleryImages,
  cleanupGalleryBlobIfUnused,
  deleteCachedGalleryBlob,
  deleteGalleryImageMetadata,
  getCachedGalleryBlob,
  getCachedGalleryImages,
  isGalleryImageDeleted,
  isGalleryImageInGallery,
  isGalleryImageReferenced,
  isGalleryImageUsedInCV
} from "./gallery";

// ============================================================
// DANE PERSONALNE
// ============================================================

export {
  cachePersonalData,
  cacheServerPersonalData,
  deletePersonalDataFromDb,
  getCachedPersonalData,
  isPersonalDataInitialized,
  markPersonalDataInitialized,
  removeInvalidPersonalPostOperations,
  removePersonalOperationsAlreadySynced,
  removePersonalOperationsFromQueue
} from "./personal";

// ============================================================
// KOLEJKA SYNCHRONIZACJI
// ============================================================

export {
  addToSyncQueue,
  clearSyncQueue,
  getPendingFromDb,
  getSyncQueue,
  normalizeCVSaveOperationsInQueue,
  removeCVOperationsFromQueue,
  removeCVQueueOperationIfUnchanged,
  removeFromPendingDb,
  updateSyncQueueItem
} from "./syncQueue";

