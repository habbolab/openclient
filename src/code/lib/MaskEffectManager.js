var MaskEffectManagerClass;
var MaskEffectManager;
var initMaskEffectManager = __esm(() => {
  "use strict";

  initExtensions();
  initPoolGroup();
  MaskEffectManagerClass = class {
    static {
      __name(this, "MaskEffectManagerClass");
    }
    constructor() {
      this._effectClasses = [];
      this._tests = [];
      this._initialized = false;
    }
    init() {
      if (!this._initialized) {
        this._initialized = true;
        this._effectClasses.forEach((e) => {
          this.add({ test: e.test, maskClass: e });
        });
      }
    }
    add(e) {
      this._tests.push(e);
    }
    getMaskEffect(e) {
      if (!this._initialized) {
        this.init();
      }
      for (let t = 0; t < this._tests.length; t++) {
        let r = this._tests[t];
        if (r.test(e)) return BigPool.get(r.maskClass, e);
      }
      return e;
    }
    returnMaskEffect(e) {
      BigPool.return(e);
    }
  };
  MaskEffectManager = new MaskEffectManagerClass();
  extensions.handleByList(ExtensionType.MaskEffect, MaskEffectManager._effectClasses);
});
