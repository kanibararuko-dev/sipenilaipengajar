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

  function saveCache(key, data) {
    try {
      localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CACHE_PREFIX + key, JSON.stringify({
        ts: Date.now(),
        data
      }));
    } catch (e) {}
  }

  function loadCache(key) {
    try {
      const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CACHE_PREFIX + key);
      return raw ? JSON.parse(raw).data : null;
    } catch (e) {
      return null;
    }
  }

  async function request(action, payload = {}, options = {}) {
    const { requireAuth = true, timeout = APP_CONFIG.REQUEST_TIMEOUT, cacheKey = "" } = options;
    const session = getSession();

    if (!APP_CONFIG.API_URL || !APP_CONFIG.API_URL.startsWith("https://script.google.com/macros/s/")) {
      throw new Error("API_URL belum valid. Periksa config.js.");
    }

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

      if (cacheKey) saveCache(cacheKey, data.data);
      return data.data;
    } catch (err) {
      clearTimeout(timer);
      if (cacheKey) {
        const cached = loadCache(cacheKey);
        if (cached !== null) return cached;
      }
      if (err.name === "AbortError") {
        throw new Error("Koneksi timeout. Periksa jaringan internet Anda lalu coba lagi.");
      }
      throw err;
    }
  }

  async function login(username, password) {
    const data = await request("auth.login", { username, password }, { requireAuth: false });
    setSession(data);
    return data;
  }

  async function logout() {
    try {
      await request("auth.logout", {}, { requireAuth: false });
    } catch (e) {}
    clearSession();
  }

  const users = {
    list: () => request("users.list", {}, { cacheKey: "users_list" }),
    save: (item) => request("users.save", item),
    remove: (user_id) => request("users.delete", { user_id })
  };

  const sekolah = {
    list: () => request("sekolah.list", {}, { cacheKey: "sekolah_list" }),
    save: (item) => request("sekolah.save", item),
    remove: (school_id) => request("sekolah.delete", { school_id })
  };

  const rombel = {
    list: (filter = {}) => request("rombel.list", filter),
    save: (item) => request("rombel.save", item),
    remove: (rombel_id) => request("rombel.delete", { rombel_id })
  };

  const siswa = {
    list: (filter = {}) => request("siswa.list", filter, { cacheKey: "siswa_list" }),
    save: (item) => request("siswa.save", item),
    bulkSave: (items) => request("siswa.bulkSave", { items }),
    remove: (siswa_id) => request("siswa.delete", { siswa_id })
  };

  const kalender = {
    list: (filter = {}) => request("kalender.list", filter, { cacheKey: "kalender_list" }),
    save: (item) => request("kalender.save", item)
  };

  const cpTpAtp = {
    list: (filter = {}) => request("cp.list", filter),
    save: (item) => request("cp.save", item),
    remove: (id) => request("cp.delete", { id })
  };

  const protaProsem = {
    list: (filter = {}) => request("prota.list", filter, { cacheKey: "prota_list" }),
    generate: (params) => request("prota.generate", params),
    syncToBank: (params) => request("prota.syncToBank", params),
    syncToBankMapel: (params) => request("prota.syncToBank", params)
  };

  const bankDataMapel = {
    list: (filter = {}) => request("bankMapel.list", filter, { cacheKey: "bank_mapel_list" })
  };

  const dataMapel = {
    list: (filter = {}) => request("dataMapel.list", filter, { cacheKey: "data_mapel_list" }),
    toggleMapelDanTP: (payload) => request("dataMapel.saveSelection", payload)
  };

  const asesmenAwal = {
    list: (filter = {}) => request("asesmenAwal.list", filter, { cacheKey: "awal_list" }),
    saveBatch: (payload) => request("asesmenAwal.saveBatch", payload),
    getPantauanSiswa: (filter = {}) => request("asesmenAwal.pantauan", filter)
  };

  const penilaianHarian = {
    list: (filter = {}) => request("ph.list", filter, { cacheKey: "ph_list" }),
    saveBatch: (payload) => request("ph.saveBatch", payload)
  };

  const sts = {
    list: (filter = {}) => request("sts.list", filter, { cacheKey: "sts_list" }),
    saveBatch: (payload) => request("sts.saveBatch", payload)
  };

  const asas = {
    list: (filter = {}) => request("asas.list", filter, { cacheKey: "asas_list" }),
    saveBatch: (payload) => request("asas.saveBatch", payload)
  };

  const rapor = {
    get: (filter = {}) => request("rapor.get", filter, { cacheKey: "rapor_list" }),
    hitungUlang: (payload) => request("rapor.recalculate", payload)
  };

  return {
    getSession,
    setSession,
    clearSession,
    saveCache,
    loadCache,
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
