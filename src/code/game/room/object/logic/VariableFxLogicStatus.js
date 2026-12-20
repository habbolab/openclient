var VariableFxLogicStatus = class {
  constructor(configId, variableId, value, overrideMinValue, overrideMaxValue, map, isInitialize, createdAt) {
    this.configId = configId;
    this.variableId = variableId;
    this.value = value;
    this.overrideMinValue = overrideMinValue;
    this.overrideMaxValue = overrideMaxValue;
    this.isInitialize = isInitialize;
    this.extra = map ?? new HabboMap();
    this.createdAt = createdAt;
    this.updatedAt = createdAt;
  }
  static {
    __name(this, "VariableFxLogicStatus");
  }
  extra;
  createdAt;
  updatedAt;
  updateId = 0;
  visibleUntilTime = 0;
  dispose() {
    if (this.extra != null) {
      this.extra.dispose();
      this.extra = null;
    }
  }
};
