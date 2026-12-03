/* Veri katmanı. Üç çalışma şekli:
   - "github": site GitHub Pages'te (kullanici.github.io). Menü data/menu.json dosyasından okunur,
     admin panelinden yapılan değişiklikler GitHub API ile doğrudan depoya kaydedilir.
   - "server": PHP destekli hostingde api.php kullanılır.
   - "demo":   ikisi de yoksa (önizleme) değişiklikler yalnızca o tarayıcıda saklanır. */
window.Store = (() => {
  const LS = "greenlight_menu_demo_v2", TK = "greenlight_gh_token";
  const MENU_PATH = "data/menu.json", AUTH_PATH = "data/auth.json";
  /* Oturum anahtarı yalnızca bu sekme açıkken tutulur (sessionStorage) */
  const ssGet = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const ssSet = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} };
  const ssDel = k => { try { sessionStorage.removeItem(k); } catch (e) {} };
  let mode = "demo", csrf = null, token = null, sha = null, queue = Promise.resolve();

  /* GitHub deposu: assets/config.js içinde yazılıysa oradan, yoksa adresten bulunur */
  const GH = (() => {
    const c = window.SITE_CONFIG || {};
    if (c.owner && c.repo) return { owner: c.owner, repo: c.repo, branch: c.branch || "main" };
    const m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    if (!m) return null;
    const first = location.pathname.split("/").filter(Boolean)[0];
    return { owner: m[1], repo: first && !first.includes(".") ? first : `${m[1]}.github.io`, branch: c.branch || "main" };
  })();
  const ghUrl = path => `https://api.github.com/repos/${GH.owner}/${GH.repo}/contents/${path}`;
  async function gh(path, opt = {}) {
    const r = await fetch(ghUrl(path) + (opt.method ? "" : `?ref=${GH.branch}&t=${Date.now()}`), {
      ...opt, cache: "no-store",
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28", ...(opt.body ? { "Content-Type": "application/json" } : {}) }
    }).catch(() => { throw new Error("GitHub'a ulaşılamadı. İnternet bağlantınızı kontrol edin."); });
    if (r.status === 401) { token = null; ssDel(TK); throw new Error("GitHub anahtarı geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın."); }
    if (r.status === 403) throw new Error("Bu anahtarın depoya yazma izni yok (Contents: Read and write gerekli).");
    return r;
  }
  const b64 = str => { const bytes = new TextEncoder().encode(str); let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(bin); };
  const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, "")), c => c.charCodeAt(0)));
  async function ghRead() {
    const r = await gh(MENU_PATH);
    if (r.status === 404) { sha = null; return null; }
    if (!r.ok) throw new Error("Menü GitHub'dan okunamadı.");
    const j = await r.json(); sha = j.sha;
    return JSON.parse(unb64(j.content));
  }
  async function ghPut(path, contentB64, message, curSha) {
    const body = { message, content: contentB64, branch: GH.branch }; if (curSha) body.sha = curSha;
    const r = await gh(path, { method: "PUT", body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) return null;
    if (!r.ok) throw new Error("GitHub'a kaydedilemedi (" + r.status + ").");
    return (await r.json()).content.sha;
  }

  const clone = o => JSON.parse(JSON.stringify(o));
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const lsDel = k => { try { localStorage.removeItem(k); } catch (e) {} };

  function normalize(d) {
    const s = window.SEED;
    if (!d || typeof d !== "object") return clone(s);
    return {
      version: 1,
      settings: Object.assign({}, s.settings, d.settings || {}),
      categories: Array.isArray(d.categories) ? d.categories : clone(s.categories),
      products: Array.isArray(d.products) ? d.products : clone(s.products)
    };
  }

  async function load() {
    if (GH) {
      mode = "github";
      const old = lsGet(TK); if (old) { ssSet(TK, old); lsDel(TK); } // eski sürümden taşı
      token = ssGet(TK);
      try {
        const r = await fetch(MENU_PATH + "?t=" + Date.now(), { cache: "no-store" });
        if (r.ok) return normalize(await r.json());
      } catch (e) {}
      return normalize(null);
    }
    try {
      const r = await fetch("api.php?action=menu", { cache: "no-store", credentials: "same-origin" });
      const ct = r.headers.get("content-type") || "";
      if (r.ok && ct.includes("json")) {
        const j = await r.json();
        if (j && j.ok) { mode = "server"; return normalize(j.data); }
      }
    } catch (e) {}
    mode = "demo";
    let d = null;
    try { d = JSON.parse(lsGet(LS) || "null"); } catch (e) {}
    return normalize(d);
  }

  async function api(action, body, isForm) {
    const opt = { method: "POST", credentials: "same-origin", headers: {} };
    if (csrf) opt.headers["X-CSRF-Token"] = csrf;
    if (isForm) opt.body = body;
    else { opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(body || {}); }
    let j;
    try {
      const r = await fetch("api.php?action=" + action, opt);
      j = await r.json();
    } catch (e) { throw new Error("Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin."); }
    if (!j.ok) throw new Error(j.error || "İşlem başarısız.");
    return j;
  }

  async function status() {
    if (mode === "github") {
      if (!token) { const a = await readAuth(); hasPw = !!a; return { setup: false, authed: false, github: true, hasPassword: hasPw }; }
      try { await checkToken(token); hasPw = !!(await readAuth()); return { setup: false, authed: true, github: true, hasPassword: hasPw }; } catch (e) { token = null; ssDel(TK); hasPw = !!(await readAuth()); return { setup: false, authed: false, github: true, hasPassword: hasPw }; }
    }
    if (mode !== "server") return { setup: false, authed: lsGet(LS + "_auth") === "1" || sessionAuthed };
    const r = await fetch("api.php?action=status", { cache: "no-store", credentials: "same-origin" });
    const j = await r.json();
    csrf = j.csrf || null;
    return j;
  }
  let sessionAuthed = false;

  async function checkToken(t) {
    const r = await fetch(`https://api.github.com/repos/${GH.owner}/${GH.repo}`, { headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${t}` }, cache: "no-store" })
      .catch(() => { throw new Error("GitHub'a ulaşılamadı."); });
    if (r.status === 401) throw new Error("Anahtar geçersiz. Kopyalarken eksik kalmadığından emin olun.");
    if (r.status === 404) throw new Error(`Bu anahtar ${GH.owner}/${GH.repo} deposunu göremiyor. Anahtarı oluştururken bu depoyu seçin.`);
    const j = await r.json();
    if (!j.permissions || !j.permissions.push) throw new Error("Anahtarın bu depoya yazma izni yok (Contents: Read and write).");
    /* Yazma iznini gerçekten sına: var olan dosyaya bilerek yanlış sürümle yazmayı dene.
       İzin varsa GitHub 409 (çakışma) döner ve hiçbir şey değişmez; izin yoksa 403/404 döner. */
    const H = { Accept: "application/vnd.github+json", Authorization: `Bearer ${t}` };
    const base = `https://api.github.com/repos/${GH.owner}/${GH.repo}/contents/${MENU_PATH}`;
    const g = await fetch(`${base}?ref=${GH.branch}&t=${Date.now()}`, { headers: H, cache: "no-store" }).catch(() => null);
    if (g && g.ok) {
      const w = await fetch(base, { method: "PUT", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ message: "izin kontrolü", content: "", sha: "0".repeat(40), branch: GH.branch }) }).catch(() => null);
      if (w && (w.status === 403 || w.status === 404)) throw new Error(`Bu anahtar ${GH.owner}/${GH.repo} deposuna yazamıyor. Doğru anahtarı (Green Light Menu Paneli) yapıştırdığınızdan emin olun.`);
    }
    return true;
  }
  /* ---- Şifreyle giriş: GitHub anahtarı, kullanıcının şifresinden türetilen anahtarla (PBKDF2 + AES-GCM) şifrelenip depoda saklanır ---- */
  const ITER = 600000;
  const toB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function deriveKey(pw, salt, iter) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function readAuth() {
    try { // önce GitHub API (anında güncel), olmazsa sitedeki kopya
      const r = await fetch(`https://api.github.com/repos/${GH.owner}/${GH.repo}/contents/${AUTH_PATH}?ref=${GH.branch}&t=${Date.now()}`, { cache: "no-store", headers: { Accept: "application/vnd.github+json" } });
      if (r.status === 404) return null;
      if (r.ok) { const j = await r.json(); return JSON.parse(unb64(j.content)); }
    } catch (e) {}
    try { const r = await fetch(AUTH_PATH + "?t=" + Date.now(), { cache: "no-store" }); if (r.ok) return await r.json(); } catch (e) {}
    return null;
  }
  async function setPassword(pw) {
    if (mode !== "github" || !token) throw new Error("Önce giriş yapın.");
    if (String(pw).length < 8) throw new Error("Şifre en az 8 karakter olmalı.");
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pw, salt, ITER);
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(token));
    const doc = { v: 1, kdf: "PBKDF2-SHA256", iter: ITER, salt: toB64(salt), iv: toB64(iv), data: toB64(ct), updatedAt: new Date().toISOString() };
    let cur = null; const r = await gh(AUTH_PATH); if (r.ok) cur = (await r.json()).sha;
    const ok = await ghPut(AUTH_PATH, b64(JSON.stringify(doc, null, 1)), "Panel şifresi güncellendi", cur);
    if (ok === null) throw new Error("Şifre kaydedilemedi, tekrar deneyin.");
    hasPw = true; return true;
  }
  let hasPw = false, fails = 0;
  async function login(password) {
    if (mode === "github") {
      const v = String(password || "").trim();
      if (/^(github_pat_|ghp_)/.test(v)) { await checkToken(v); token = v; ssSet(TK, v); return true; } // yedek: anahtarla giriş
      const a = await readAuth();
      if (!a) throw new Error("Henüz panel şifresi belirlenmemiş. GitHub erişim anahtarınızla giriş yapın.");
      if (fails >= 3) await new Promise(r => setTimeout(r, 1500 * fails));
      let t;
      try { const key = await deriveKey(password, fromB64(a.salt), a.iter || ITER); t = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(a.iv) }, key, fromB64(a.data))); }
      catch (e) { fails++; throw new Error("Şifre hatalı."); }
      fails = 0;
      try { await checkToken(t); } catch (e) { throw new Error("Şifre doğru ama kayıtlı GitHub anahtarı artık geçersiz (süresi dolmuş olabilir). Yeni bir anahtarla giriş yapıp şifrenizi yeniden belirleyin."); }
      token = t; ssSet(TK, t); return true;
    }
    if (mode !== "server") {
      if (password !== "demo") throw new Error("Şifre hatalı. Önizleme modunda şifre: demo");
      sessionAuthed = true; return true;
    }
    const j = await api("login", { password }); csrf = j.csrf; return true;
  }
  async function setup(password) { const j = await api("setup", { password }); csrf = j.csrf; return true; }
  async function logout() { if (mode === "server") await api("logout"); if (mode === "github") { token = null; ssDel(TK); lsDel(TK); } sessionAuthed = false; csrf = null; }
  /* Admin paneli açıldığında en güncel menüyü (yayın gecikmesi olmadan) doğrudan depodan okur */
  async function loadLatest() { if (mode !== "github" || !token) return null; const d = await ghRead(); return normalize(d); }
  async function changePassword(current, next) { if (mode !== "server") throw new Error("Önizleme modunda şifre değiştirilemez."); await api("password", { current, next }); }

  async function save(data) {
    if (mode === "github") {
      const content = b64(JSON.stringify({ ...data, updatedAt: new Date().toISOString() }, null, 1));
      const run = async () => {
        if (sha === null) { try { await ghRead(); } catch (e) {} }
        let n = await ghPut(MENU_PATH, content, "Menü güncellendi (yönetim paneli)", sha);
        if (n === null) { await ghRead(); n = await ghPut(MENU_PATH, content, "Menü güncellendi (yönetim paneli)", sha); }
        if (n === null) throw new Error("Kayıt çakıştı, sayfayı yenileyip tekrar deneyin.");
        sha = n;
      };
      const p = queue.then(run, run); queue = p.catch(() => {}); return p;
    }
    if (mode === "server") { await api("save", { data }); return; }
    if (!lsSet(LS, JSON.stringify(data))) throw new Error("Tarayıcı depolama alanı dolu. Daha küçük fotoğraflar kullanın.");
  }
  function resetDemo() { lsDel(LS); }

  /* Fotoğrafı tarayıcıda küçültür (en fazla 1000 px), sonra sunucuya yükler ya da demo için veri olarak döndürür */
  function shrink(file, max = 1000) {
    return new Promise((res, rej) => {
      if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return rej(new Error("Yalnızca JPG, PNG, WEBP veya GIF yükleyebilirsiniz."));
      if (file.size > 15 * 1024 * 1024) return rej(new Error("Dosya 15 MB'tan büyük."));
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(b => b ? res(b) : rej(new Error("Görsel işlenemedi.")), "image/jpeg", .82);
      };
      img.onerror = () => { URL.revokeObjectURL(u); rej(new Error("Görsel okunamadı.")); };
      img.src = u;
    });
  }
  async function uploadImage(file, max) {
    const blob = await shrink(file, max);
    if (mode === "github") {
      const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(new Error("Görsel okunamadı.")); fr.readAsDataURL(blob); });
      const name = "uploads/" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 10) + ".jpg";
      const ok = await ghPut(name, data.split(",")[1], "Fotoğraf yüklendi (yönetim paneli)");
      if (ok === null) throw new Error("Fotoğraf yüklenemedi, tekrar deneyin.");
      window.Photos && (Photos.cache[name] = data); // yayına çıkana kadar panelde göstermek için
      return name;
    }
    if (mode === "server") {
      const fd = new FormData(); fd.append("file", blob, "foto.jpg");
      const j = await api("upload", fd, true); return j.url;
    }
    return await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(new Error("Görsel okunamadı.")); fr.readAsDataURL(blob); });
  }

  return { load, loadLatest, setPassword, get hasPassword() { return hasPw; }, save, status, login, setup, logout, changePassword, uploadImage, resetDemo, normalize, get mode() { return mode; }, get repo() { return GH; } };
})();

/* Ortak yardımcılar */
window.U = {
  /* Türk Gıda Kodeksi Gıda Etiketleme ve Tüketicileri Bilgilendirme Yönetmeliği Ek-1: alerjiye veya intoleransa neden olan 14 madde */
  ALLERGENS: [
    ["gluten", "Gluten", "Gluten içeren tahıllar (buğday, çavdar, arpa, yulaf vb.)"],
    ["kabuklu", "Kabuklular", "Kabuklular (karides, yengeç, ıstakoz vb.)"],
    ["yumurta", "Yumurta", "Yumurta ve yumurta ürünleri"],
    ["balik", "Balık", "Balık ve balık ürünleri"],
    ["yerfistigi", "Yer fıstığı", "Yer fıstığı ve ürünleri"],
    ["soya", "Soya", "Soya fasulyesi ve ürünleri"],
    ["sut", "Süt", "Süt ve süt ürünleri (laktoz dahil)"],
    ["kuruyemis", "Sert kabuklu meyve", "Sert kabuklu meyveler (badem, fındık, ceviz, kaju, antep fıstığı vb.)"],
    ["kereviz", "Kereviz", "Kereviz ve ürünleri"],
    ["hardal", "Hardal", "Hardal ve ürünleri"],
    ["susam", "Susam", "Susam tohumu ve ürünleri"],
    ["sulfit", "Sülfit", "Kükürt dioksit ve sülfitler (10 mg/kg veya 10 mg/L üzeri)"],
    ["lupin", "Acı bakla", "Acı bakla (lupin) ve ürünleri"],
    ["yumusakca", "Yumuşakçalar", "Yumuşakçalar (midye, kalamar, ahtapot vb.)"]
  ],
  allergenName(k) { const a = this.ALLERGENS.find(x => x[0] === k); return a ? a[1] : k; },
  esc: s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]),
  price: (n, cur) => {
    const v = Number(n); if (!isFinite(v)) return "";
    return v.toLocaleString("tr-TR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " " + (cur || "₺");
  },
  color: (c, f) => /^#[0-9a-fA-F]{6}$/.test(c || "") ? c : f,
  norm: s => String(s || "").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i"),
  shade(hex, amt) { const n = parseInt(hex.slice(1), 16); const f = x => Math.max(0, Math.min(255, Math.round(x + amt * 255))); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(x => x.toString(16).padStart(2, "0")).join(""); },
  logo(main, accent) {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 2l26 15v30L32 62 6 47V17Z" fill="${main}" stroke="${accent}" stroke-width="3"/><path d="M32 9l20 11.5v23L32 55 12 43.5v-23Z" fill="none" stroke="#fff" stroke-width="1.2" opacity=".55"/>` +
      `<path d="M32 44c-9-4-12-12-8-20 5 3 8 8 8 14 0-6 3-11 8-14 4 8 1 16-8 20Z" fill="#fff"/><path d="M32 44V30" stroke="${main}" stroke-width="1.6"/><circle cx="32" cy="20" r="3" fill="${accent}"/></svg>`;
  }
};
