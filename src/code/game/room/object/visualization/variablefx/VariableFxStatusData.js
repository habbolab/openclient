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
    let minValue = Number(this.overrideMinValue);
    return this.overrideMinValue == null || !isFinite(minValue) ? null : minValue;
  }
  get effectiveOverrideMaxValue() {
    let maxValue = Number(this.overrideMaxValue);
    return this.overrideMaxValue == null || !isFinite(maxValue) ? null : maxValue;
  }
};
