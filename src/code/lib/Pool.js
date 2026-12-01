var Pool;
var initPool = __esm(() => {
  "use strict";

  Pool = class {
    static {
      __name(this, "Pool");
    }
    constructor(e, t) {
      this._pool = [];
      this._count = 0;
      this._index = 0;
      this._classType = e;
      if (t) {
        this.prepopulate(t);
      }
    }
    prepopulate(e) {
      for (let t = 0; t < e; t++) this._pool[this._index++] = new this._classType();
      this._count += e;
    }
    get(e) {
      let t;
      if (this._index > 0) {
        t = this._pool[--this._index];
      } else {
        t = new this._classType();
        this._count++;
      }
      t.init?.(e);
      return t;
    }
    return(e) {
      e.reset?.();
      this._pool[this._index++] = e;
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
      if (this._pool.length > 0 && this._pool[0].destroy) for (let e = 0; e < this._index; e++) this._pool[e].destroy();
      this._pool.length = 0;
      this._count = 0;
      this._index = 0;
    }
  };
});
