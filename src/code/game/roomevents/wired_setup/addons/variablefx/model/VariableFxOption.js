var VariableFxOption = class {
  constructor(e, key, r = null) {
    this.id = e;
    this.key = key;
    this.runtimeValue = r ?? key;
  }
  static {
    __name(this, "VariableFxOption");
  }
  runtimeValue;
};
