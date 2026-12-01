var VariableFxStatusData = class {
  constructor(e, t = null, r = null, a = null, s = false) {
    this.value = e;
    this.overrideMinValue = t;
    this.overrideMaxValue = r;
    this.isInitialize = s;
    this.extra = a ?? new HabboMap();
  }
  static {
    __name(this, "VariableFxStatusData");
  }
  extra;
  get effectiveOverrideMinValue() {
    let e = Number(this.overrideMinValue);
    return this.overrideMinValue == null || !isFinite(e) ? null : e;
  }
  get effectiveOverrideMaxValue() {
    let e = Number(this.overrideMaxValue);
    return this.overrideMaxValue == null || !isFinite(e) ? null : e;
  }
};
