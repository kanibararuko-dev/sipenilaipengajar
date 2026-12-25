/**
 * config.js
 * Konfigurasi Global Aplikasi SIPENILAI (Multi-Sekolah & Multi-Jenjang SD-SMA)
 */

const APP_CONFIG = {
  APP_NAME: "SIPENILAI",
  APP_VERSION: "1.0.0",
  // Ganti URL di bawah ini dengan URL hasil Deploy Web App dari Google Apps Script (kode.gs)
  API_URL: "https://script.google.com/macros/s/AKfycbwE_oOEcshn_aEVGZT_6JkqocCqi5MtshMWwMv2jzaALoebWYvWGM_pjkISRFxd7mNi/exec",

  // Timeout request (ms) — diperpanjang untuk jaringan pedalaman yang lambat
  REQUEST_TIMEOUT: 25000,

  // Key penyimpanan lokal (session & cache offline sederhana)
  STORAGE_KEYS: {
    SESSION: "sipenilai_session_v1",
    CACHE_PREFIX: "sipenilai_cache_"
  },

  // Daftar Peran (Role)
  ROLES: {
    ADMIN: "ADMIN", // Operator / Admin Server (akses penuh semua sekolah/jenjang)
    GURU: "GURU"    // Guru (data sekolah, siswa, lihat/cetak prota-prosem, input nilai)
  },

  // Pemetaan Jenjang, Kelas, dan Fase Kurikulum Merdeka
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

  // Default Semester
  SEMESTER: ["Ganjil (1)", "Genap (2)"],

  // Nama-nama Sheet di Google Spreadsheet (harus sama dengan kode.gs)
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

  // Batas default penanda pantauan khusus pada Asesmen Awal
  // Nilai di bawah ambang ini otomatis ditandai untuk dipantau selama 1 semester
  DEFAULT_KKTP: 70
};

// Bekukan konfigurasi agar tidak berubah tidak sengaja saat runtime
Object.freeze(APP_CONFIG);
Object.freeze(APP_CONFIG.STORAGE_KEYS);
Object.freeze(APP_CONFIG.ROLES);
Object.freeze(APP_CONFIG.SHEETS);
