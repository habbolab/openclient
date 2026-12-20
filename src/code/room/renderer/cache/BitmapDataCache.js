var BitmapDataCache = class {
  static {
    __name(this, "BitmapDataCache");
  }
  _cacheItems = new HabboMap();
  _memUsage = 0;
  _memLimit = 0;
  _maxMemLimit = 0;
  _memLimitIncrement = 0;
  _canCompress = true;
  onItemReleased = __name(() => {
    this._canCompress = true;
  }, "onItemReleased");
  constructor(e, t, r = 1) {
    this._memLimit = e * 1024 * 1024;
    this._maxMemLimit = t * 1024 * 1024;
    this._memLimitIncrement = Math.max(0, r * 1024 * 1024);
  }
  get memUsage() {
    return this._memUsage;
  }
  get memLimit() {
    return this._memLimit;
  }
  dispose() {
    let keys = this._cacheItems.getKeys();
    for (let t of keys) {
      this._cacheItems.getValue(t)?.detachReleaseListener();
      this.removeItem(t);
    }
    this._cacheItems.dispose();
  }
  compress() {
    if (this.memUsage <= this.memLimit) return;
    if (!this._canCompress) {
      this.increaseMemoryLimit();
      return;
    }
    this._canCompress = false;
    let values = this._cacheItems.getValues();
    values.sort((t, r) => r.useCount - t.useCount);
    for (let i = values.length - 1; i >= 0; i--) {
      let r = values[i];
      if (r.useCount <= 1) this.removeItem(r.name);
      else break;
    }
    this.increaseMemoryLimit();
  }
  getBitmapData(e) {
    let value = this._cacheItems.getValue(e) ?? null;
    if (value == null) return null;
    let bitmapData = value.bitmapData;
    return bitmapData != null && bitmapData.disposed
      ? (this._cacheItems.remove(value.name), (this._memUsage -= value.memUsage), value.dispose(), null)
      : bitmapData;
  }
  addBitmapData(e, extendedBitmapData) {
    if (
      extendedBitmapData == null ||
      extendedBitmapData.width <= 0 ||
      extendedBitmapData.height <= 0 ||
      extendedBitmapData.disposed
    )
      return;
    let value = this._cacheItems.getValue(e) ?? null;
    if (value != null) {
      if (value.bitmapData === extendedBitmapData) return;
      let bitmapData = value.bitmapData;
      if (bitmapData != null) {
        this._memUsage -= bitmapData.width * bitmapData.height * 4;
      }
      value.bitmapData = extendedBitmapData;
    } else this._cacheItems.add(e, new BitmapDataCacheItem(extendedBitmapData, e, this.onItemReleased));
    this._memUsage += extendedBitmapData.width * extendedBitmapData.height * 4;
    this._canCompress = true;
  }
  increaseMemoryLimit() {
    this._memLimit = Math.min(this._maxMemLimit, this._memLimit + this._memLimitIncrement);
  }
  removeItem(e) {
    let value = this._cacheItems.getValue(e) ?? null;
    return value == null || value.useCount > 1
      ? false
      : (this._cacheItems.remove(value.name), (this._memUsage -= value.memUsage), value.dispose(), true);
  }
};
