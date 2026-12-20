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
    prepopulate(classType, count) {
      this.getPool(classType).prepopulate(count);
    }
    get(classType, data) {
      return this.getPool(classType).get(data);
    }
    return(item) {
      this.getPool(item.constructor).return(item);
    }
    getPool(classType) {
      if (!this._poolsByClass.has(classType)) {
        this._poolsByClass.set(classType, new Pool(classType));
      }
      return this._poolsByClass.get(classType);
    }
    stats() {
      let stats = {};
      this._poolsByClass.forEach((pool) => {
        let key = stats[pool._classType.name] ? pool._classType.name + pool._classType.ID : pool._classType.name;
        stats[key] = { free: pool.totalFree, used: pool.totalUsed, size: pool.totalSize };
      });
      return stats;
    }
    clear() {
      this._poolsByClass.forEach((pool) => pool.clear());
      this._poolsByClass.clear();
    }
  };
  BigPool = new PoolGroupClass();
  GlobalResourceRegistry.register(BigPool);
});
