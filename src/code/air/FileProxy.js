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
  localFilePath(fileName) {
    return this.#fileBridge != null
      ? (this.#fileBridge?.resolveLocalFileUrl?.(`${bundlesPathPrefix}${fileName}`) ??
          resolveUrlAgainstDocumentBase(`${bundlesPathPrefix}${fileName}`))
      : resolveUrlAgainstDocumentBase(`${bundlesPathPrefix}${fileName}`);
  }
  cacheFilePath(fileName) {
    return this.#fileBridge != null
      ? (this.#fileBridge?.resolveCacheFileUrl?.(`${cachePathPrefix}${fileName}`) ?? "")
      : "";
  }
  loadLocalBitmapData(fileName, callback) {
    this.addCallback(fileName, callback);
    this.loadLocalFileAsBitmapData(fileName);
  }
  cacheFileExists(fileName) {
    if (this.#fileBridge == null) return false;
    try {
      return this.#fileBridge?.cacheFileExists?.(`${cachePathPrefix}${fileName}`) ?? false;
    } catch {
      return false;
    }
  }
  localFileExists(fileName) {
    if (this.#fileBridge == null) return false;
    try {
      return this.#fileBridge?.localFileExists?.(`${bundlesPathPrefix}${fileName}`) ?? false;
    } catch {
      return false;
    }
  }
  readCache(fileName) {
    if (this.#fileBridge == null) return null;
    try {
      let bytes = this.#fileBridge?.readCache?.(`${cachePathPrefix}${fileName}`);
      return bytes == null ? null : ByteArray.fromBytesCopy(Uint8Array.from(bytes));
    } catch {}
    return null;
  }
  readCacheAsync(fileName, callback) {
    if (this.#fileBridge == null) {
      callback(null);
      return;
    }
    let fileBridge = this.#fileBridge;
    if (fileBridge?.readCacheAsync != null) {
      fileBridge
        .readCacheAsync(`${cachePathPrefix}${fileName}`)
        .then((bytes) => {
          callback(bytes == null ? null : ByteArray.fromBytesCopy(Uint8Array.from(bytes)));
        })
        .catch((error) => {
          callback(null);
        });
      return;
    }
    callback(this.readCache(fileName));
  }
  writeCache(fileName, data) {
    if (this.#fileBridge != null)
      try {
        this.#fileBridge?.writeCache?.(`${cachePathPrefix}${fileName}`, data.toUint8Array());
      } catch {}
  }
  writeCacheAsync(fileName, data) {
    if (this.#fileBridge == null) return;
    let fileBridge = this.#fileBridge;
    if (fileBridge?.writeCacheAsync != null) {
      fileBridge.writeCacheAsync(`${cachePathPrefix}${fileName}`, data.toUint8Array()).catch((error) => {});
      return;
    }
    this.writeCache(fileName, data);
  }
  deleteCacheDirectory(directory) {
    if (this.#fileBridge != null)
      try {
        this.#fileBridge?.deleteCacheDirectory?.(`${cachePathPrefix}${directory}`);
      } catch {}
  }
  swapObjectToDisk(object) {
    if (this.#fileBridge != null)
      try {
        let swapId = this.#fileBridge?.swapObjectToDisk?.(object);
        if (swapId != null && swapId >= 0) return swapId;
      } catch {}
    let swapId = ++FileProxy._swapObjectCounter;
    this._swappedObjects.set(swapId, cloneStructured(object));
    return swapId;
  }
  swapObjectFromDisk(swapId) {
    if (this.#fileBridge != null)
      try {
        let object = this.#fileBridge?.swapObjectFromDisk?.(swapId);
        if (object != null) return object;
      } catch {}
    let object = this._swappedObjects.get(swapId) ?? null;
    this._swappedObjects.delete(swapId);
    return object;
  }
  addCallback(fileName, callback) {
    let callbacks = this._localFileCallbacks.get(fileName) ?? [];
    callbacks.push(callback);
    this._localFileCallbacks.set(fileName, callbacks);
  }
  doLocalFileCallbacks(fileName, bitmapData) {
    let callbacks = this._localFileCallbacks.get(fileName);
    if (callbacks != null) {
      for (let callback of callbacks) callback?.(bitmapData ? bitmapData.clone() : null);
      bitmapData?.dispose();
      this._localFileCallbacks.delete(fileName);
    }
  }
  async loadLocalFileAsBitmapData(fileName) {
    try {
      let bitmapDataFromUrl = await loadBitmapDataFromUrl(this.localFilePath(fileName));
      if (bitmapDataFromUrl == null) {
        this.doLocalFileCallbacks(fileName, null);
        return;
      }
      this.doLocalFileCallbacks(fileName, bitmapDataFromUrl);
    } catch {
      this.doLocalFileCallbacks(fileName, null);
    }
  }
};
