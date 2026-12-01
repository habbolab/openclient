var VariableFxStatusModelEntry = class VariableFxStatusModelEntry {
  constructor(e, t, r, a, s, o, d, c, f, l = false) {
    this.configId = e;
    this.variableId = t;
    this.createdAt = r;
    this.updateId = a;
    this.value = s;
    this.overrideMinValue = o;
    this.overrideMaxValue = d;
    this.extra = c;
    this.isInitialize = f;
    this.invisible = l;
  }
  static {
    __name(this, "VariableFxStatusModelEntry");
  }
  clone() {
    return new VariableFxStatusModelEntry(
      this.configId,
      this.variableId,
      this.createdAt,
      this.updateId,
      this.value,
      this.overrideMinValue,
      this.overrideMaxValue,
      this.extra.clone(),
      this.isInitialize,
      this.invisible,
    );
  }
  dispose() {
    if (this.extra != null) {
      this.extra.dispose();
      this.extra = null;
    }
  }
};
