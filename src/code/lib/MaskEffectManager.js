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
        this._effectClasses.forEach((effectClass) => {
          this.add({ test: effectClass.test, maskClass: effectClass });
        });
      }
    }
    add(test) {
      this._tests.push(test);
    }
    getMaskEffect(mask) {
      if (!this._initialized) {
        this.init();
      }
      for (let i = 0; i < this._tests.length; i++) {
        let maskTest = this._tests[i];
        if (maskTest.test(mask)) return BigPool.get(maskTest.maskClass, mask);
      }
      return mask;
    }
    returnMaskEffect(effect) {
      BigPool.return(effect);
    }
  };
  MaskEffectManager = new MaskEffectManagerClass();
  extensions.handleByList(ExtensionType.MaskEffect, MaskEffectManager._effectClasses);
});
