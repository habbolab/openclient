var PoolGroupClass;
var BigPool;
var initPoolGroup = __esm(() => {
  "use strict";

  initGlobalResourceRegistry();
  initPool();
  PoolGroupClass = class {
    static {
      __name(this, "PoolGroupClass");
    }
    constructor() {
      this._poolsByClass = new Map();
    }
    prepopulate(e, t) {
      this.getPool(e).prepopulate(t);
    }
    get(e, t) {
      return this.getPool(e).get(t);
    }
    return(e) {
      this.getPool(e.constructor).return(e);
    }
    getPool(e) {
      if (!this._poolsByClass.has(e)) {
        this._poolsByClass.set(e, new Pool(e));
      }
      return this._poolsByClass.get(e);
    }
    stats() {
      let e = {};
      this._poolsByClass.forEach((t) => {
        let r = e[t._classType.name] ? t._classType.name + t._classType.ID : t._classType.name;
        e[r] = { free: t.totalFree, used: t.totalUsed, size: t.totalSize };
      });
      return e;
    }
    clear() {
      this._poolsByClass.forEach((e) => e.clear());
      this._poolsByClass.clear();
    }
  };
  BigPool = new PoolGroupClass();
  GlobalResourceRegistry.register(BigPool);
});
