// ============================================================
// 4. POMOCNICZA FUNKCJA DATY
// ============================================================

const getTimestamp = (value) => {
  if (!value) {
    return 0;
  }

  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
};

// ============================================================
// 14. NORMALIZACJA DANYCH PERSONALNYCH DO PORÓWNANIA
// ============================================================

const normalizePersonalValue = (value) => {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim().toLowerCase();
};

const getPersonalComparableData = (item) => {
  if (!item || typeof item !== "object") {
    return {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      city: "",
    };
  }

  return {
    firstName: normalizePersonalValue(item.firstName ?? item.first_name),
    lastName: normalizePersonalValue(item.lastName ?? item.last_name),
    email: normalizePersonalValue(item.email),
    phone: normalizePersonalValue(item.phone),
    city: normalizePersonalValue(item.city),
  };
};

const arePersonalRecordsEqual = (localData, serverData) => {
  const local = getPersonalComparableData(localData);
  const server = getPersonalComparableData(serverData);

  return (
    local.firstName === server.firstName &&
    local.lastName === server.lastName &&
    local.email === server.email &&
    local.phone === server.phone &&
    local.city === server.city
  );
};

// ============================================================
// 22. NORMALIZACJA DATY CV
// ============================================================

const normalizeDate = (value, fallback) => {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);

  if (!Number.isNaN(date.getTime())) {
    return date.toISOString();
  }

  return fallback;
};

export {
  getTimestamp,
  normalizePersonalValue,
  getPersonalComparableData,
  arePersonalRecordsEqual,
  normalizeDate,
};
