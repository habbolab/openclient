var FileProxy = class FileProxy {
  static {
    __name(this, "FileProxy");
  }
  static _swapObjectCounter = 0;
  _localFileCallbacks = new Map();
  _swappedObjects = new Map();
  #fileBridge;
  constructor(e = null) {
    this.#fileBridge = e;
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
  loadLocalBitmapData(e, t) {
    this.addCallback(e, t);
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
  readCacheAsync(e, t) {
    if (this.#fileBridge == null) {
      t(null);
      return;
    }
    let r = this.#fileBridge;
    if (r?.readCacheAsync != null) {
      r.readCacheAsync(`${cachePathPrefix}${e}`)
        .then((a) => {
          t(a == null ? null : ByteArray.fromBytesCopy(Uint8Array.from(a)));
        })
        .catch((a) => {
          t(null);
        });
      return;
    }
    t(this.readCache(e));
  }
  writeCache(e, t) {
    if (this.#fileBridge != null)
      try {
        this.#fileBridge?.writeCache?.(`${cachePathPrefix}${e}`, t.toUint8Array());
      } catch {}
  }
  writeCacheAsync(e, t) {
    if (this.#fileBridge == null) return;
    let r = this.#fileBridge;
    if (r?.writeCacheAsync != null) {
      r.writeCacheAsync(`${cachePathPrefix}${e}`, t.toUint8Array()).catch((a) => {});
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
  addCallback(e, t) {
    let r = this._localFileCallbacks.get(e) ?? [];
    r.push(t);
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
      let t = await loadBitmapDataFromUrl(this.localFilePath(e));
      if (t == null) {
        this.doLocalFileCallbacks(e, null);
        return;
      }
      this.doLocalFileCallbacks(e, t);
    } catch {
      this.doLocalFileCallbacks(e, null);
    }
  }
};
