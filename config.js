/**
 * config.js
 * Konfigurasi Aplikasi SIPENILAI
 * Multi-Sekolah & Multi-Jenjang (SD-SMP-SMA)
 */

// DAFTAR SEKOLAH. Satu sekolah = satu spreadsheet + satu deployment Apps Script.
// Kode: huruf kecil/angka tanpa spasi. Link sekolah: ...?sekolah=kode
// Jangan ubah kode "utama" dan jangan ganti kode yang sudah dipakai (draf nilai ikut kode).
const DAFTAR_SEKOLAH = {
  utama: {
    nama: "SD YPPK Kali Wet",
    url: "https://script.google.com/macros/s/AKfycbwE_oOEcshn_aEVGZT_6JkqocCqi5MtshMWwMv2jzaALoebWYvWGM_pjkISRFxd7mNi/exec"
  }
  , latihan: {
    nama: "SD Latihan",
    url: "https://script.google.com/macros/s/AKfycby8Wummk7xpb68btUQhZdqlj0YGfsNpYTN0Nb2XhFOtee6DkTbQpJpL8Mido_spUbl9_g/exec"
  }
  // , contoh: { nama: "SD Contoh", url: "https://script.google.com/macros/s/XXXX/exec" }
};

// Kode dari link; bila link tanpa kode, pakai kode terakhir di perangkat ini
const SEKOLAH_AKTIF = (() => {
  const ada = (k) => Object.prototype.hasOwnProperty.call(DAFTAR_SEKOLAH, k);
  const dariLink = new URLSearchParams(location.search).get("sekolah");
  let kode = "";
  try {
    kode = dariLink !== null ? dariLink.trim().toLowerCase() : (localStorage.getItem("sipenilai_sekolah") || "");
    if (ada(kode)) localStorage.setItem("sipenilai_sekolah", kode);
  } catch (e) {
    kode = String(dariLink || "").trim().toLowerCase();
  }
  if (!kode) kode = "utama";
  // Kode salah tidak boleh diam-diam masuk ke sekolah lain
  return ada(kode)
    ? { kode, dikenal: true, ...DAFTAR_SEKOLAH[kode] }
    : { kode: "tidak_dikenal", dikenal: false, nama: "", url: "" };
})();

// Pemisah data di perangkat. Sekolah "utama" memakai kunci lama agar draf tidak hilang.
const KUNCI_SEKOLAH = SEKOLAH_AKTIF.kode === "utama" ? "" : SEKOLAH_AKTIF.kode + "_";

const APP_CONFIG = {
  SEKOLAH: SEKOLAH_AKTIF,
  KUNCI_SEKOLAH,
  // Versi aplikasi untuk penanda cache & UI
  APP_VERSION: "2026.12.27-sekolah",

  // URL Web App Google Apps Script hasil Deploy terbaru Anda
  API_URL: SEKOLAH_AKTIF.url,

  // Waktu tunggu request (ms) - dinaikkan agar tahan latensi cold-start Apps Script
  REQUEST_TIMEOUT: 60000,

  // Interval Auto-Sync (60000 ms = 60 detik)
  AUTO_SYNC_INTERVAL_MS: 60000,

  // Batas KKTP default jika belum diatur pada TP
  DEFAULT_KKTP: 60,

  // Tabel KKTP: >= 80 sangat menguasai, >= 70 menguasai, >= 60 cukup menguasai, < 60 perlu penguatan
  NILAI_SANGAT_BAIK: 80,
  NILAI_BAIK: 70,

  // Kunci penyimpanan lokal (localStorage)
  STORAGE_KEYS: {
    SESSION: `sipenilai_${KUNCI_SEKOLAH}session_v1`,
    CACHE_PREFIX: `sipenilai_${KUNCI_SEKOLAH}cache_v1_`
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
