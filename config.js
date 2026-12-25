/**
 * config.js
 * Konfigurasi Global Aplikasi SIPENILAI (Multi-Sekolah & Multi-Jenjang SD-SMA)
 */

const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycbwE_oOEcshn_aEVGZT_6JkqocCqi5MtshMWwMv2jzaALoebWYvWGM_pjkISRFxd7mNi/exec";

function resolveApiUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = (params.get("api") || "").trim();
    if (fromQuery.startsWith("https://script.google.com/macros/s/")) {
      localStorage.setItem("sipenilai_api_url_override", fromQuery);
      return fromQuery;
    }
    const fromStorage = (localStorage.getItem("sipenilai_api_url_override") || "").trim();
    if (fromStorage.startsWith("https://script.google.com/macros/s/")) {
      return fromStorage;
    }
  } catch (e) {
    // Abaikan jika akses storage/query diblokir
  }
  return DEFAULT_API_URL.trim();
}

const APP_CONFIG = {
  APP_NAME: "SIPENILAI",
  APP_VERSION: "1.1.1",
  API_URL: resolveApiUrl(),

  REQUEST_TIMEOUT: 25000,

  STORAGE_KEYS: {
    SESSION: "sipenilai_session_v1",
    CACHE_PREFIX: "sipenilai_cache_"
  },

  ROLES: {
    ADMIN: "ADMIN",
    GURU: "GURU"
  },

  JENJANG: {
    SD: {
      label: "SD / MI",
      kelas: ["1", "2", "3", "4", "5", "6"],
      fase: { "1": "A", "2": "A", "3": "B", "4": "B", "5": "C", "6": "C" }
    },
    SMP: {
      label: "SMP / MTs",
      kelas: ["7", "8", "9"],
      fase: { "7": "D", "8": "D", "9": "D" }
    },
    SMA: {
      label: "SMA / SMK / MA",
      kelas: ["10", "11", "12"],
      fase: { "10": "E", "11": "F", "12": "F" }
    }
  },

  SEMESTER: ["Ganjil (1)", "Genap (2)"],

  SHEETS: {
    USERS: "Users",
    SEKOLAH: "Data_Sekolah",
    ROMBEL: "Data_Rombel",
    SISWA: "Data_Siswa",
    KALENDER: "Kalender_Akademik",
    CP_TP_ATP: "CP_TP_ATP",
    PROTA_PROSEM: "Prota_Prosem",
    BANK_DATA_MAPEL: "Bank_Data_Mapel",
    DATA_MAPEL: "Data_Mapel",
    ASESMEN_AWAL: "Asesmen_Awal",
    PENILAIAN_HARIAN: "Penilaian_Harian",
    STS: "Nilai_STS",
    ASAS: "Nilai_ASAS",
    RAPOR: "Rapor"
  },

  DEFAULT_KKTP: 70
};

Object.freeze(APP_CONFIG);
Object.freeze(APP_CONFIG.STORAGE_KEYS);
Object.freeze(APP_CONFIG.ROLES);
Object.freeze(APP_CONFIG.SHEETS);
