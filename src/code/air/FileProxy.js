var FileProxy = class FileProxy {
  static {
    __name(this, "FileProxy");
  }
  static _swapObjectCounter = 0;
  _localFileCallbacks = new Map();
  _swappedObjects = new Map();
  #fileBridge;
  constructor(fileBridge = null) {
    this.#fileBridge = fileBridge;
  }
  dispose() {
    this._localFileCallbacks.clear();
    this._swappedObjects.clear();
  }
  clearCache() {
    if (this.#fileBridge != null) {
      this.#fileBridge?.clearCache?.();
    }
    this.deleteCacheDirectory("");
  }
  localFilePath(e) {
    return this.#fileBridge != null
      ? (this.#fileBridge?.resolveLocalFileUrl?.(`${bundlesPathPrefix}${e}`) ??
          resolveUrlAgainstDocumentBase(`${bundlesPathPrefix}${e}`))
      : resolveUrlAgainstDocumentBase(`${bundlesPathPrefix}${e}`);
  }
  cacheFilePath(e) {
    return this.#fileBridge != null ? (this.#fileBridge?.resolveCacheFileUrl?.(`${cachePathPrefix}${e}`) ?? "") : "";
  }
  loadLocalBitmapData(e, callback) {
    this.addCallback(e, callback);
    this.loadLocalFileAsBitmapData(e);
  }
  cacheFileExists(e) {
    if (this.#fileBridge == null) return false;
    try {
      return this.#fileBridge?.cacheFileExists?.(`${cachePathPrefix}${e}`) ?? false;
    } catch {
      return false;
    }
  }
  localFileExists(e) {
    if (this.#fileBridge == null) return false;
    try {
      return this.#fileBridge?.localFileExists?.(`${bundlesPathPrefix}${e}`) ?? false;
    } catch {
      return false;
    }
  }
  readCache(e) {
    if (this.#fileBridge == null) return null;
    try {
      let t = this.#fileBridge?.readCache?.(`${cachePathPrefix}${e}`);
      return t == null ? null : ByteArray.fromBytesCopy(Uint8Array.from(t));
    } catch {}
    return null;
  }
  readCacheAsync(e, callback) {
    if (this.#fileBridge == null) {
      callback(null);
      return;
    }
    let fileBridge = this.#fileBridge;
    if (fileBridge?.readCacheAsync != null) {
      fileBridge
        .readCacheAsync(`${cachePathPrefix}${e}`)
        .then((a) => {
          callback(a == null ? null : ByteArray.fromBytesCopy(Uint8Array.from(a)));
        })
        .catch((a) => {
          callback(null);
        });
      return;
    }
    callback(this.readCache(e));
  }
  writeCache(e, t) {
    if (this.#fileBridge != null)
      try {
        this.#fileBridge?.writeCache?.(`${cachePathPrefix}${e}`, t.toUint8Array());
      } catch {}
  }
  writeCacheAsync(e, t) {
    if (this.#fileBridge == null) return;
    let fileBridge = this.#fileBridge;
    if (fileBridge?.writeCacheAsync != null) {
      fileBridge.writeCacheAsync(`${cachePathPrefix}${e}`, t.toUint8Array()).catch((a) => {});
      return;
    }
    this.writeCache(e, t);
  }
  deleteCacheDirectory(e) {
    if (this.#fileBridge != null)
      try {
        this.#fileBridge?.deleteCacheDirectory?.(`${cachePathPrefix}${e}`);
      } catch {}
  }
  swapObjectToDisk(e) {
    if (this.#fileBridge != null)
      try {
        let r = this.#fileBridge?.swapObjectToDisk?.(e);
        if (r != null && r >= 0) return r;
      } catch {}
    let t = ++FileProxy._swapObjectCounter;
    this._swappedObjects.set(t, cloneStructured(e));
    return t;
  }
  swapObjectFromDisk(e) {
    if (this.#fileBridge != null)
      try {
        let r = this.#fileBridge?.swapObjectFromDisk?.(e);
        if (r != null) return r;
      } catch {}
    let t = this._swappedObjects.get(e) ?? null;
    this._swappedObjects.delete(e);
    return t;
  }
  addCallback(e, callback) {
    let r = this._localFileCallbacks.get(e) ?? [];
    r.push(callback);
    this._localFileCallbacks.set(e, r);
  }
  doLocalFileCallbacks(e, t) {
    let r = this._localFileCallbacks.get(e);
    if (r != null) {
      for (let a of r) a?.(t ? t.clone() : null);
      t?.dispose();
      this._localFileCallbacks.delete(e);
    }
  }
  async loadLocalFileAsBitmapData(e) {
    try {
      let bitmapDataFromUrl = await loadBitmapDataFromUrl(this.localFilePath(e));
      if (bitmapDataFromUrl == null) {
        this.doLocalFileCallbacks(e, null);
        return;
      }
      this.doLocalFileCallbacks(e, bitmapDataFromUrl);
    } catch {
      this.doLocalFileCallbacks(e, null);
    }
  }
};
