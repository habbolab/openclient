var VariableFxOption = class {
  constructor(e, t, r = null) {
    this.id = e;
    this.key = t;
    this.runtimeValue = r ?? t;
  }
  static {
    __name(this, "VariableFxOption");
  }
  runtimeValue;
};
