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
  constructor(options) {
    this._baseUrl = normalizeBaseUrl(options.baseUrl);
    this._cacheKeyPrefix = options.cacheKeyPrefix ?? "habbo-air-cache:";
    this._localFilePaths = new Set();
    // patch 059-release-layout
    for (let localFile of options.localFiles ?? [])
      this._localFilePaths.add(normalizeRelativePath(`bundles/${localFile}.swf`));
    // end patch 059-release-layout
  }
  clearCache() {
    let localStorage = getLocalStorage();
    if (localStorage != null) {
      let keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        let key = localStorage.key(i);
        if (key != null && key.startsWith(this._cacheKeyPrefix)) {
          keysToRemove.push(key);
        }
      }
      for (let key of keysToRemove) localStorage.removeItem(key);
    }
    this._memoryCacheEntries.clear();
  }
  resolveLocalFileUrl(path) {
    return new URL(normalizeRelativePath(path), this._baseUrl).toString();
  }
  resolveCacheFileUrl(path) {
    return `habbo-air-cache://${normalizeRelativePath(path)}`;
  }
  cacheFileExists(path) {
    return this.readCacheEntry(path) != null;
  }
  localFileExists(path) {
    return this._localFilePaths.has(normalizeRelativePath(path));
  }
  readCache(path) {
    let entry = this.readCacheEntry(path);
    return entry == null ? null : base64ToBytes(entry);
  }
  async readCacheAsync(path) {
    return this.readCache(path);
  }
  writeCache(path, bytes) {
    let key = this.cacheKeyForPath(path);
    let encoded = bytesToBase64(bytes);
    let localStorage = getLocalStorage();
    if (localStorage != null)
      try {
        localStorage.setItem(key, encoded);
        return;
      } catch {}
    this._memoryCacheEntries.set(key, encoded);
  }
  async writeCacheAsync(path, bytes) {
    this.writeCache(path, bytes);
  }
  deleteCacheDirectory(directory) {
    let prefix = this.cacheKeyForPath(directory);
    let localStorage = getLocalStorage();
    if (localStorage != null) {
      let matchingKeys = [];
      for (let index = 0; index < localStorage.length; index++) {
        let key = localStorage.key(index);
        if (key != null && key.startsWith(prefix)) {
          matchingKeys.push(key);
        }
      }
      for (let storedKey of matchingKeys) localStorage.removeItem(storedKey);
    }
    for (let memoryKey of Array.from(this._memoryCacheEntries.keys()))
      if (memoryKey.startsWith(prefix)) {
        this._memoryCacheEntries.delete(memoryKey);
      }
  }
  swapObjectToDisk(object) {
    let handle = ++this._swapObjectCounter;
    this._swappedObjects.set(handle, cloneStructuredForFileBridge(object));
    return handle;
  }
  swapObjectFromDisk(handle) {
    let object = this._swappedObjects.get(handle) ?? null;
    this._swappedObjects.delete(handle);
    return object;
  }
  cacheKeyForPath(path) {
    return `${this._cacheKeyPrefix}${normalizeRelativePath(path)}`;
  }
  readCacheEntry(path) {
    let key = this.cacheKeyForPath(path);
    let localStorage = getLocalStorage();
    if (localStorage != null) {
      let item = localStorage.getItem(key);
      if (item != null) return item;
    }
    return this._memoryCacheEntries.get(key) ?? null;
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
  addEventListener(type, listener) {
    let listeners = this._listeners.get(type) ?? new Set();
    listeners.add(listener);
    this._listeners.set(type, listeners);
  }
  removeEventListener(type, listener) {
    let listeners = this._listeners.get(type);
    if (listeners != null) {
      listeners.delete(listener);
      if (listeners.size === 0) {
        this._listeners.delete(type);
      }
    }
  }
  setBackgroundExecutionAllowed(backgroundExecutionAllowed) {
    this._backgroundExecutionAllowed = backgroundExecutionAllowed;
  }
  exit(exitCode = 0) {
    this.emit("exit");
    if (!(typeof window > "u")) {
      if (this._reloadOnRestart && exitCode !== 0) {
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
  emit(type) {
    let listeners = this._listeners.get(type);
    if (listeners != null) for (let listener of Array.from(listeners)) listener();
  }
};
