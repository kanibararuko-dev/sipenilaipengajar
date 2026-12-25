/**
 * api.js
 * Layer Komunikasi Frontend <-> Google Apps Script (kode.gs)
 * Aplikasi SIPENILAI
 */

const SipenilaiAPI = (() => {
  function getSession() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(sessionData) {
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.SESSION, JSON.stringify(sessionData));
  }

  function clearSession() {
    localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.SESSION);
  }

  /**
   * Helper: request POST ke Google Apps Script Web App
   * Menggunakan Content-Type: text/plain;charset=utf-8 untuk menghindari CORS preflight di GAS
   */
  async function request(action, payload = {}, options = {}) {
    const { requireAuth = true, timeout = APP_CONFIG.REQUEST_TIMEOUT } = options;
    const session = getSession();

    if (requireAuth && !session?.token) {
      throw new Error("Sesi habis atau Anda belum login. Silakan login kembali.");
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    const body = JSON.stringify({
      action,
      token: session?.token || "",
      payload
    });

    try {
      const res = await fetch(APP_CONFIG.API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body,
        signal: controller.signal
      });

      clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`Server merespons dengan status HTTP ${res.status}`);
      }

      const data = await res.json();
      if (!data || data.status !== "ok") {
        throw new Error(data?.message || "Terjadi kesalahan pada server.");
      }

      return data.data;
    } catch (err) {
      clearTimeout(timer);
      if (err.name === "AbortError") {
        throw new Error("Koneksi timeout. Periksa jaringan internet Anda lalu coba lagi.");
      }
      throw err;
    }
  }

  // ==============================
  // MODUL 1: AUTENTIKASI
  // ==============================
  async function login(username, password) {
    const data = await request("auth.login", { username, password }, { requireAuth: false });
    setSession(data);
    return data;
  }

  async function logout() {
    try {
      await request("auth.logout", {}, { requireAuth: false });
    } catch (e) {
      // Tetap bersihkan sesi lokal walau offline
    }
    clearSession();
  }

  // ==============================
  // MODUL 1B: KELOLA AKUN (KHUSUS ADMIN)
  // ==============================
  const users = {
    list: () => request("users.list"),
    save: (item) => request("users.save", item), // { user_id?, username, password?, name, role, school_id, active }
    remove: (user_id) => request("users.delete", { user_id })
  };

  // ==============================
  // MODUL 2: MASTER SEKOLAH, ROMBEL, SISWA
  // ==============================
  const sekolah = {
    list: () => request("sekolah.list"),
    save: (item) => request("sekolah.save", item),
    remove: (school_id) => request("sekolah.delete", { school_id })
  };

  const rombel = {
    list: (filter = {}) => request("rombel.list", filter),
    save: (item) => request("rombel.save", item),
    remove: (rombel_id) => request("rombel.delete", { rombel_id })
  };

  const siswa = {
    list: (filter = {}) => request("siswa.list", filter),
    save: (item) => request("siswa.save", item),
    bulkSave: (items) => request("siswa.bulkSave", { items }),
    remove: (siswa_id) => request("siswa.delete", { siswa_id })
  };

  // ==============================
  // MODUL 3: PERENCANAAN (ADMIN)
  // ==============================
  const kalender = {
    list: (filter = {}) => request("kalender.list", filter),
    save: (item) => request("kalender.save", item)
  };

  const cpTpAtp = {
    list: (filter = {}) => request("cp.list", filter),
    save: (item) => request("cp.save", item),
    remove: (id) => request("cp.delete", { id })
  };

  const protaProsem = {
    list: (filter = {}) => request("prota.list", filter),
    generate: (params) => request("prota.generate", params),
    syncToBankMapel: (params) => request("prota.syncToBank", params)
  };

  // ==============================
  // MODUL 4: BANK_DATA_MAPEL & DATA_MAPEL
  // ==============================
  const bankDataMapel = {
    list: (filter = {}) => request("bankMapel.list", filter)
  };

  const dataMapel = {
    list: (filter = {}) => request("dataMapel.list", filter),
    toggleMapelDanTP: (payload) => request("dataMapel.saveSelection", payload)
  };

  // ==============================
  // MODUL 5: RANTAI PENILAIAN (GURU)
  // ==============================
  const asesmenAwal = {
    list: (filter = {}) => request("asesmenAwal.list", filter),
    saveBatch: (payload) => request("asesmenAwal.saveBatch", payload),
    getPantauanSiswa: (filter = {}) => request("asesmenAwal.pantauan", filter)
  };

  const penilaianHarian = {
    list: (filter = {}) => request("ph.list", filter),
    saveBatch: (payload) => request("ph.saveBatch", payload)
  };

  const sts = {
    list: (filter = {}) => request("sts.list", filter),
    saveBatch: (payload) => request("sts.saveBatch", payload)
  };

  const asas = {
    list: (filter = {}) => request("asas.list", filter),
    saveBatch: (payload) => request("asas.saveBatch", payload)
  };

  const rapor = {
    get: (filter = {}) => request("rapor.get", filter),
    hitungUlang: (payload) => request("rapor.recalculate", payload)
  };

  return {
    getSession,
    setSession,
    clearSession,
    request,
    login,
    logout,
    users,
    sekolah,
    rombel,
    siswa,
    kalender,
    cpTpAtp,
    protaProsem,
    bankDataMapel,
    dataMapel,
    asesmenAwal,
    penilaianHarian,
    sts,
    asas,
    rapor
  };
})();
