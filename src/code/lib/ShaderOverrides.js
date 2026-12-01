var ShaderOverrides;
var initShaderOverrides = __esm(() => {
  "use strict";

  initCreateIdFromString();
  ShaderOverrides = class ShaderOverrides {
    static {
      __name(this, "ShaderOverrides");
    }
    constructor(e) {
      this.data = { ...e };
      let t = Object.keys(e)
        .sort()
        .map((r) => `${r}:${e[r]}`)
        .join("|");
      this.id = createIdFromString(t, "shader-overrides");
    }
    static from(e) {
      return e instanceof ShaderOverrides ? e : new ShaderOverrides(e);
    }
  };
});
