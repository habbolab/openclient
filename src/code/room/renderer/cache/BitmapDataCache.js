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
  constructor(memLimitMb, maxMemLimitMb, memLimitIncrementMb = 1) {
    this._memLimit = memLimitMb * 1024 * 1024;
    this._maxMemLimit = maxMemLimitMb * 1024 * 1024;
    this._memLimitIncrement = Math.max(0, memLimitIncrementMb * 1024 * 1024);
  }
  get memUsage() {
    return this._memUsage;
  }
  get memLimit() {
    return this._memLimit;
  }
  dispose() {
    let keys = this._cacheItems.getKeys();
    for (let name of keys) {
      this._cacheItems.getValue(name)?.detachReleaseListener();
      this.removeItem(name);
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
    values.sort((itemA, itemB) => itemB.useCount - itemA.useCount);
    for (let i = values.length - 1; i >= 0; i--) {
      let item = values[i];
      if (item.useCount <= 1) this.removeItem(item.name);
      else break;
    }
    this.increaseMemoryLimit();
  }
  getBitmapData(name) {
    let value = this._cacheItems.getValue(name) ?? null;
    if (value == null) return null;
    let bitmapData = value.bitmapData;
    return bitmapData != null && bitmapData.disposed
      ? (this._cacheItems.remove(value.name), (this._memUsage -= value.memUsage), value.dispose(), null)
      : bitmapData;
  }
  addBitmapData(name, extendedBitmapData) {
    if (
      extendedBitmapData == null ||
      extendedBitmapData.width <= 0 ||
      extendedBitmapData.height <= 0 ||
      extendedBitmapData.disposed
    )
      return;
    let value = this._cacheItems.getValue(name) ?? null;
    if (value != null) {
      if (value.bitmapData === extendedBitmapData) return;
      let bitmapData = value.bitmapData;
      if (bitmapData != null) {
        this._memUsage -= bitmapData.width * bitmapData.height * 4;
      }
      value.bitmapData = extendedBitmapData;
    } else this._cacheItems.add(name, new BitmapDataCacheItem(extendedBitmapData, name, this.onItemReleased));
    this._memUsage += extendedBitmapData.width * extendedBitmapData.height * 4;
    this._canCompress = true;
  }
  increaseMemoryLimit() {
    this._memLimit = Math.min(this._maxMemLimit, this._memLimit + this._memLimitIncrement);
  }
  removeItem(name) {
    let value = this._cacheItems.getValue(name) ?? null;
    return value == null || value.useCount > 1
      ? false
      : (this._cacheItems.remove(value.name), (this._memUsage -= value.memUsage), value.dispose(), true);
  }
};
