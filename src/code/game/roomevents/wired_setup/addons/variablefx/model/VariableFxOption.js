var VariableFxOption = class {
  constructor(id, key, runtimeValueOverride = null) {
    this.id = id;
    this.key = key;
    this.runtimeValue = runtimeValueOverride ?? key;
  }
  static {
    __name(this, "VariableFxOption");
  }
  runtimeValue;
};
