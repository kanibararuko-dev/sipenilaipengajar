/**
 * api.js
 * Layer Komunikasi Frontend <-> Google Apps Script (Kode.gs)
 * Aplikasi SIPENILAI
 */

const SipenilaiAPI = (() => {
  function normSchool(val) {
    return String(val ?? "").replace(/\s+/g, "").trim().toUpperCase();
  }

  function getConfig() {
    if (typeof APP_CONFIG === "undefined" || !APP_CONFIG) {
      throw new Error("APP_CONFIG tidak ditemukan. Pastikan config.js dimuat sebelum api.js.");
    }
    return APP_CONFIG;
  }

  function getSession() {
    try {
      const cfg = getConfig();
      const raw = localStorage.getItem(cfg.STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(sessionData) {
    if (!sessionData || !sessionData.token) return;
    const cfg = getConfig();
    const normalized = {
      ...sessionData,
      role: String(sessionData.role || "GURU").toUpperCase(),
      school_id: normSchool(sessionData.school_id) || "ALL"
    };
    localStorage.setItem(cfg.STORAGE_KEYS.SESSION, JSON.stringify(normalized));
  }

  function clearSession() {
    try {
      const cfg = getConfig();
      localStorage.removeItem(cfg.STORAGE_KEYS.SESSION);
    } catch (e) {}
  }

  function getScopeSuffix() {
    const s = getSession();
    const role = String(s?.role || "ANON").toUpperCase();
    const school = normSchool(s?.school_id) || "ALL";
    const user = String(s?.user_id || s?.username || "").trim().toLowerCase();
    return `${role}_${school}_${user}_`;
  }

  function saveCache(key, data) {
    try {
      const cfg = getConfig();
      const scopedKey = cfg.STORAGE_KEYS.CACHE_PREFIX + getScopeSuffix() + key;
      localStorage.setItem(scopedKey, JSON.stringify({
        ts: Date.now(),
        data
      }));
    } catch (e) {}
  }

  function loadCache(key) {
    try {
      const cfg = getConfig();
      const scopedKey = cfg.STORAGE_KEYS.CACHE_PREFIX + getScopeSuffix() + key;
      const raw = localStorage.getItem(scopedKey);
      return raw ? JSON.parse(raw).data : null;
    } catch (e) {
      return null;
    }
  }

  function clearCache(prefix = "") {
    try {
      const cfg = getConfig();
      const basePrefix = cfg.STORAGE_KEYS.CACHE_PREFIX;
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(basePrefix)) continue;
        if (!prefix || k.includes(prefix)) keys.push(k);
      }
      keys.forEach(k => localStorage.removeItem(k));
    } catch (e) {}
  }

  function isExplicitAuthErrorMessage(msg) {
    const m = String(msg || "").toLowerCase();
    return (
      m.includes("sesi tidak valid") ||
      m.includes("sesi telah berakhir") ||
      m.includes("token sesi tidak ditemukan") ||
      m.includes("sudah logout") ||
      m.includes("silakan login")
    );
  }

  async function request(action, payload = {}, options = {}) {
    const cfg = getConfig();
    const {
      requireAuth = true,
      timeout = Math.max(Number(cfg.REQUEST_TIMEOUT) || 60000, 45000),
      cacheKey = "",
      useCacheOnError = false
    } = options;

    const session = getSession();

    if (!cfg.API_URL || !String(cfg.API_URL).startsWith("https://script.google.com/macros/s/")) {
      throw new Error("API_URL belum valid. Periksa config.js.");
    }

    if (requireAuth && !session?.token) {
      const err = new Error("Sesi tidak ditemukan. Silakan login kembali.");
      err.isAuthError = true;
      throw err;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    const body = JSON.stringify({
      action,
      token: String(session?.token || "").trim(),
      payload: payload || {}
    });

    try {
      const res = await fetch(cfg.API_URL, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body,
        signal: controller.signal
      });

      clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`HTTP_${res.status}: Server merespons dengan status HTTP ${res.status}`);
      }

      const text = await res.text();
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        throw new Error("INVALID_JSON: Respons server bukan JSON valid.");
      }

      if (!parsed || parsed.status !== "ok") {
        const msg = parsed?.message || "Terjadi kesalahan pada server.";
        const err = new Error(msg);
        if (isExplicitAuthErrorMessage(msg)) {
          err.isAuthError = true;
        }
        throw err;
      }

      if (cacheKey) saveCache(cacheKey, parsed.data);
      return parsed.data;
    } catch (err) {
      clearTimeout(timer);
      console.error(`[SIPENILAI API] action=${action}`, err);

      if (err && err.isAuthError) {
        throw err;
      }

      if (cacheKey && useCacheOnError) {
        const cached = loadCache(cacheKey);
        if (cached !== null) return cached;
      }

      if (err && err.name === "AbortError") {
        throw new Error("TIMEOUT: Koneksi timeout. Coba klik Muat Ulang.");
      }
      throw err;
    }
  }

  async function login(username, password) {
    clearCache();
    const data = await request(
      "auth.login",
      { username: String(username || "").trim().toLowerCase(), password },
      { requireAuth: false, useCacheOnError: false }
    );
    setSession(data);
    return getSession();
  }

  async function logout() {
    const session = getSession();
    try {
      if (session?.token) {
        await request("auth.logout", {}, { requireAuth: false, useCacheOnError: false });
      }
    } catch (e) {}
    clearSession();
    clearCache();
  }

  const users = {
    list: () => request("users.list", {}, { cacheKey: "users_list" }),
    save: async (item) => {
      const r = await request("users.save", item);
      clearCache("users_list");
      clearCache("bootstrap_data");
      return r;
    },
    remove: async (user_id) => {
      const r = await request("users.delete", { user_id });
      clearCache("users_list");
      clearCache("bootstrap_data");
      return r;
    }
  };

  const sekolah = {
    list: () => request("sekolah.list", {}, { cacheKey: "sekolah_list" }),
    save: async (item) => {
      const r = await request("sekolah.save", item);
      clearCache("sekolah_list");
      clearCache("bootstrap_data");
      return r;
    },
    remove: async (school_id) => {
      const r = await request("sekolah.delete", { school_id });
      clearCache("sekolah_list");
      clearCache("bootstrap_data");
      return r;
    }
  };

  const rombel = {
    list: (filter = {}) => request("rombel.list", filter),
    save: (item) => request("rombel.save", item),
    remove: (rombel_id) => request("rombel.delete", { rombel_id })
  };

  const siswa = {
    list: (filter = {}) => request("siswa.list", filter, { cacheKey: "siswa_list" }),
    save: async (item) => {
      const r = await request("siswa.save", item);
      clearCache("siswa_list");
      clearCache("bootstrap_data");
      return r;
    },
    bulkSave: async (items) => {
      const r = await request("siswa.bulkSave", { items });
      clearCache("siswa_list");
      clearCache("bootstrap_data");
      return r;
    },
    remove: async (siswa_id) => {
      const r = await request("siswa.delete", { siswa_id });
      clearCache("siswa_list");
      clearCache("bootstrap_data");
      return r;
    }
  };

  const kalender = {
    list: (filter = {}) => request("kalender.list", filter, { cacheKey: "kalender_list" }),
    save: async (item) => {
      const r = await request("kalender.save", item);
      clearCache("kalender_list");
      clearCache("bootstrap_data");
      return r;
    }
  };

  const cpTpAtp = {
    list: (filter = {}) => request("cp.list", filter),
    save: (item) => request("cp.save", item),
    remove: (id) => request("cp.delete", { id })
  };

  const protaProsem = {
    list: (filter = {}) => request("prota.list", filter, { cacheKey: "prota_list" })
  };

  const bankDataMapel = {
    list: (filter = {}) => request("bankMapel.list", filter, { cacheKey: "bank_mapel_list" })
  };

  const dataMapel = {
    list: (filter = {}) => request("dataMapel.list", filter, { cacheKey: "data_mapel_list" }),
    toggleMapelDanTP: async (payload) => {
      const r = await request("dataMapel.saveSelection", payload);
      clearCache("data_mapel_list");
      clearCache("bootstrap_data");
      return r;
    }
  };

  const asesmenAwal = {
    list: (filter = {}) => request("asesmenAwal.list", filter, { cacheKey: "awal_list" }),
    saveBatch: async (payload) => {
      const r = await request("asesmenAwal.saveBatch", payload);
      clearCache("awal_list");
      clearCache("bootstrap_data");
      return r;
    },
    getPantauanSiswa: (filter = {}) => request("asesmenAwal.pantauan", filter)
  };

  const penilaianHarian = {
    list: (filter = {}) => request("ph.list", filter, { cacheKey: "ph_list" }),
    saveBatch: async (payload) => {
      const r = await request("ph.saveBatch", payload);
      clearCache("ph_list");
      clearCache("bootstrap_data");
      return r;
    }
  };

  const sts = {
    list: (filter = {}) => request("sts.list", filter, { cacheKey: "sts_list" }),
    saveBatch: async (payload) => {
      const r = await request("sts.saveBatch", payload);
      clearCache("sts_list");
      clearCache("bootstrap_data");
      return r;
    }
  };

  const asas = {
    list: (filter = {}) => request("asas.list", filter, { cacheKey: "asas_list" }),
    saveBatch: async (payload) => {
      const r = await request("asas.saveBatch", payload);
      clearCache("asas_list");
      clearCache("bootstrap_data");
      return r;
    }
  };

  const rapor = {
    get: (filter = {}) => request("rapor.get", filter, { cacheKey: "rapor_list" }),
    hitungUlang: (payload) => request("rapor.recalculate", payload)
  };

  const raporTambahan = {
    save: async (payload) => {
      const r = await request("raporTambahan.save", payload);
      clearCache("bootstrap_data");
      return r;
    }
  };

  async function ubah(action, payload) {
    const r = await request(action, payload);
    clearCache("bootstrap_data");
    return r;
  }
  const bankInduk = { save: (p) => ubah("mapel.save", p) };
  const rencana = {
    save: (p) => ubah("rencana.save", p),
    setujui: (id) => ubah("rencana.setujui", { id }),
    kembalikan: (id, catatan) => ubah("rencana.kembalikan", { id, catatan })
  };
  const tujuan = { setAktif: (changes) => ubah("tp.setAktif", { changes }) };

  async function bootstrap(filter = {}) {
    const session = getSession();
    const isAdmin = String(session?.role || "").toUpperCase() === "ADMIN";
    const sessionSchool = normSchool(session?.school_id);
    const reqSchool = isAdmin
      ? normSchool(filter?.school_id)
      : (sessionSchool && sessionSchool !== "ALL" ? sessionSchool : normSchool(filter?.school_id));
    const semester = String(filter?.semester || "").trim();

    const queryFilter = {
      school_id: reqSchool,
      semester
    };

    // Jika gagal, lempar error supaya layar tetap menampilkan data terakhir (bukan jadi kosong)
    const bootData = await request("bootstrap.get", queryFilter, { cacheKey: "bootstrap_data" });
    return bootData;
  }

  return {
    getSession,
    setSession,
    clearSession,
    saveCache,
    loadCache,
    clearCache,
    request,
    login,
    logout,
    bootstrap,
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
    rapor,
    raporTambahan,
    bankInduk,
    rencana,
    tujuan
  };
})();
