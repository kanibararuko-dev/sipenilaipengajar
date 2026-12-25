/**
 * config.js
 * Konfigurasi Aplikasi SIPENILAI
 * Multi-Sekolah & Multi-Jenjang (SD-SMP-SMA)
 */

const APP_CONFIG = {
  // Ganti dengan URL Web App Google Apps Script hasil Deploy terbaru Anda
  API_URL: "https://script.google.com/macros/s/GANTI_DENGAN_DEPLOYMENT_ID_ANDA/exec",

  // Waktu tunggu request (ms)
  REQUEST_TIMEOUT: 25000,

  // Interval Auto-Sync dinaikkan ke 120 detik (2 menit) agar tidak membebani Apps Script
  AUTO_SYNC_INTERVAL_MS: 120000,

  // Batas KKTP default jika belum diatur pada TP
  DEFAULT_KKTP: 70,

  // Kunci penyimpanan lokal (localStorage)
  STORAGE_KEYS: {
    SESSION: "sipenilai_session_v1",
    CACHE_PREFIX: "sipenilai_cache_v1_"
  },

  // Peran pengguna
  ROLES: {
    ADMIN: "ADMIN",
    GURU: "GURU"
  },

  // Referensi jenjang, kelas, dan fase
  JENJANG: {
    SD: {
      kelas: ["1", "2", "3", "4", "5", "6"],
      fase: {
        "1": "A",
        "2": "A",
        "3": "B",
        "4": "B",
        "5": "C",
        "6": "C"
      }
    },
    SMP: {
      kelas: ["7", "8", "9"],
      fase: {
        "7": "D",
        "8": "D",
        "9": "D"
      }
    },
    SMA: {
      kelas: ["10", "11", "12"],
      fase: {
        "10": "E",
        "11": "F",
        "12": "F"
      }
    }
  }
};
