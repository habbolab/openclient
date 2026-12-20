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
    add(test) {
      this._tests.push(test);
    }
    getMaskEffect(e) {
      if (!this._initialized) {
        this.init();
      }
      for (let i = 0; i < this._tests.length; i++) {
        let r = this._tests[i];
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
