var VariableFxStatusData = class {
  constructor(value, overrideMinValue = null, overrideMaxValue = null, map = null, isInitialize = false) {
    this.value = value;
    this.overrideMinValue = overrideMinValue;
    this.overrideMaxValue = overrideMaxValue;
    this.isInitialize = isInitialize;
    this.extra = map ?? new HabboMap();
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
