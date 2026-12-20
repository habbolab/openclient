var ShaderOverrides;
var initShaderOverrides = __esm(() => {
  "use strict";

  initCreateIdFromString();
  ShaderOverrides = class ShaderOverrides {
    static {
      __name(this, "ShaderOverrides");
    }
    constructor(data) {
      this.data = { ...data };
      let signature = Object.keys(data)
        .sort()
        .map((key) => `${key}:${data[key]}`)
        .join("|");
      this.id = createIdFromString(signature, "shader-overrides");
    }
    static from(overrides) {
      return overrides instanceof ShaderOverrides ? overrides : new ShaderOverrides(overrides);
    }
  };
});
