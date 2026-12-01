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
    let e = this._cacheItems.getKeys();
    for (let t of e) {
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
    let e = this._cacheItems.getValues();
    e.sort((t, r) => r.useCount - t.useCount);
    for (let t = e.length - 1; t >= 0; t--) {
      let r = e[t];
      if (r.useCount <= 1) this.removeItem(r.name);
      else break;
    }
    this.increaseMemoryLimit();
  }
  getBitmapData(e) {
    let t = this._cacheItems.getValue(e) ?? null;
    if (t == null) return null;
    let r = t.bitmapData;
    return r != null && r.disposed
      ? (this._cacheItems.remove(t.name), (this._memUsage -= t.memUsage), t.dispose(), null)
      : r;
  }
  addBitmapData(e, t) {
    if (t == null || t.width <= 0 || t.height <= 0 || t.disposed) return;
    let r = this._cacheItems.getValue(e) ?? null;
    if (r != null) {
      if (r.bitmapData === t) return;
      let a = r.bitmapData;
      if (a != null) {
        this._memUsage -= a.width * a.height * 4;
      }
      r.bitmapData = t;
    } else this._cacheItems.add(e, new BitmapDataCacheItem(t, e, this.onItemReleased));
    this._memUsage += t.width * t.height * 4;
    this._canCompress = true;
  }
  increaseMemoryLimit() {
    this._memLimit = Math.min(this._maxMemLimit, this._memLimit + this._memLimitIncrement);
  }
  removeItem(e) {
    let t = this._cacheItems.getValue(e) ?? null;
    return t == null || t.useCount > 1
      ? false
      : (this._cacheItems.remove(t.name), (this._memUsage -= t.memUsage), t.dispose(), true);
  }
};
