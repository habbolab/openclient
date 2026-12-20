var VariableFxStatusModelEntry = class VariableFxStatusModelEntry {
  constructor(
    configId,
    variableId,
    createdAt,
    updateId,
    value,
    overrideMinValue,
    overrideMaxValue,
    extra,
    isInitialize,
    invisible = false,
  ) {
    this.configId = configId;
    this.variableId = variableId;
    this.createdAt = createdAt;
    this.updateId = updateId;
    this.value = value;
    this.overrideMinValue = overrideMinValue;
    this.overrideMaxValue = overrideMaxValue;
    this.extra = extra;
    this.isInitialize = isInitialize;
    this.invisible = invisible;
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
