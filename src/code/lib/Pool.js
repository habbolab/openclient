var Pool;
var initPool = __esm(() => {
  "use strict";

  Pool = class {
    static {
      __name(this, "Pool");
    }
    constructor(classType, prepopulateCount) {
      this._pool = [];
      this._count = 0;
      this._index = 0;
      this._classType = classType;
      if (prepopulateCount) {
        this.prepopulate(prepopulateCount);
      }
    }
    prepopulate(count) {
      for (let i = 0; i < count; i++) this._pool[this._index++] = new this._classType();
      this._count += count;
    }
    get(data) {
      let item;
      if (this._index > 0) {
        item = this._pool[--this._index];
      } else {
        item = new this._classType();
        this._count++;
      }
      item.init?.(data);
      return item;
    }
    return(item) {
      item.reset?.();
      this._pool[this._index++] = item;
    }
    get totalSize() {
      return this._count;
    }
    get totalFree() {
      return this._index;
    }
    get totalUsed() {
      return this._count - this._index;
    }
    clear() {
      if (this._pool.length > 0 && this._pool[0].destroy) for (let i = 0; i < this._index; i++) this._pool[i].destroy();
      this._pool.length = 0;
      this._count = 0;
      this._index = 0;
    }
  };
});
