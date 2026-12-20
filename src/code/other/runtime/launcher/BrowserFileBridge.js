var BrowserFileBridge = class {
  static {
    __name(this, "BrowserFileBridge");
  }
  _baseUrl;
  _cacheKeyPrefix;
  _localFilePaths;
  _swappedObjects = new Map();
  _swapObjectCounter = 0;
  _memoryCacheEntries = new Map();
  constructor(e) {
    this._baseUrl = normalizeBaseUrl(e.baseUrl);
    this._cacheKeyPrefix = e.cacheKeyPrefix ?? "habbo-air-cache:";
    this._localFilePaths = new Set();
    // patch 059-release-layout
    for (let r of e.localFiles ?? []) this._localFilePaths.add(normalizeRelativePath(`bundles/${r}.swf`));
    // end patch 059-release-layout
  }
  clearCache() {
    let localStorage = getLocalStorage();
    if (localStorage != null) {
      let r = [];
      for (let t = 0; t < localStorage.length; t++) {
        let i = localStorage.key(t);
        if (i != null && i.startsWith(this._cacheKeyPrefix)) {
          r.push(i);
        }
      }
      for (let t of r) localStorage.removeItem(t);
    }
    this._memoryCacheEntries.clear();
  }
  resolveLocalFileUrl(e) {
    return new URL(normalizeRelativePath(e), this._baseUrl).toString();
  }
  resolveCacheFileUrl(e) {
    return `habbo-air-cache://${normalizeRelativePath(e)}`;
  }
  cacheFileExists(e) {
    return this.readCacheEntry(e) != null;
  }
  localFileExists(e) {
    return this._localFilePaths.has(normalizeRelativePath(e));
  }
  readCache(e) {
    let r = this.readCacheEntry(e);
    return r == null ? null : base64ToBytes(r);
  }
  async readCacheAsync(e) {
    return this.readCache(e);
  }
  writeCache(e, r) {
    let t = this.cacheKeyForPath(e);
    let i = bytesToBase64(r);
    let localStorage = getLocalStorage();
    if (localStorage != null)
      try {
        localStorage.setItem(t, i);
        return;
      } catch {}
    this._memoryCacheEntries.set(t, i);
  }
  async writeCacheAsync(e, r) {
    this.writeCache(e, r);
  }
  deleteCacheDirectory(e) {
    let r = this.cacheKeyForPath(e);
    let localStorage = getLocalStorage();
    if (localStorage != null) {
      let i = [];
      for (let s = 0; s < localStorage.length; s++) {
        let o = localStorage.key(s);
        if (o != null && o.startsWith(r)) {
          i.push(o);
        }
      }
      for (let s of i) localStorage.removeItem(s);
    }
    for (let i of Array.from(this._memoryCacheEntries.keys()))
      if (i.startsWith(r)) {
        this._memoryCacheEntries.delete(i);
      }
  }
  swapObjectToDisk(e) {
    let r = ++this._swapObjectCounter;
    this._swappedObjects.set(r, cloneStructuredForFileBridge(e));
    return r;
  }
  swapObjectFromDisk(e) {
    let r = this._swappedObjects.get(e) ?? null;
    this._swappedObjects.delete(e);
    return r;
  }
  cacheKeyForPath(e) {
    return `${this._cacheKeyPrefix}${normalizeRelativePath(e)}`;
  }
  readCacheEntry(e) {
    let r = this.cacheKeyForPath(e);
    let localStorage = getLocalStorage();
    if (localStorage != null) {
      let item = localStorage.getItem(r);
      if (item != null) return item;
    }
    return this._memoryCacheEntries.get(r) ?? null;
  }
};
var BrowserApplicationBridge = class {
  static {
    __name(this, "BrowserApplicationBridge");
  }
  _reloadOnRestart;
  _listeners = new Map();
  _backgroundExecutionAllowed = false;
  constructor(reloadOnRestart) {
    this._reloadOnRestart = reloadOnRestart;
    if (typeof window < "u") {
      window.addEventListener("pagehide", this.onWindowPageHide);
    }
  }
  initializeBridge() {}
  addEventListener(e, r) {
    let t = this._listeners.get(e) ?? new Set();
    t.add(r);
    this._listeners.set(e, t);
  }
  removeEventListener(e, r) {
    let t = this._listeners.get(e);
    if (t != null) {
      t.delete(r);
      if (t.size === 0) {
        this._listeners.delete(e);
      }
    }
  }
  setBackgroundExecutionAllowed(backgroundExecutionAllowed) {
    this._backgroundExecutionAllowed = backgroundExecutionAllowed;
  }
  exit(e = 0) {
    this.emit("exit");
    if (!(typeof window > "u")) {
      if (this._reloadOnRestart && e !== 0) {
        window.setTimeout(() => {
          window.location.reload();
        }, 0);
        return;
      }
      if (!this._backgroundExecutionAllowed && typeof window.close == "function") {
        window.close();
      }
    }
  }
  onWindowPageHide = __name(() => {
    this.emit("exit");
  }, "onWindowPageHide");
  emit(e) {
    let r = this._listeners.get(e);
    if (r != null) for (let t of Array.from(r)) t();
  }
};
