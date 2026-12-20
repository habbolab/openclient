var VariableFxStatusUpdateData = class VariableFxStatusUpdateData {
  constructor(statusKey, isInitialize, isUserEntity, entityId, value, overrideMinValue, overrideMaxValue, map) {
    this.statusKey = statusKey;
    this.isInitialize = isInitialize;
    this.isUserEntity = isUserEntity;
    this.entityId = entityId;
    this.value = value;
    this.overrideMinValue = overrideMinValue;
    this.overrideMaxValue = overrideMaxValue;
    this.configId = VariableFxStatusUpdateData.parseConfigId(statusKey);
    this.variableId = VariableFxStatusUpdateData.parseVariableId(statusKey);
    this.extra = map ?? new HabboMap();
  }
  static {
    __name(this, "VariableFxStatusUpdateData");
  }
  configId;
  variableId;
  extra;
  static parseConfigId(e) {
    return Number(e.split("|")[0]) | 0;
  }
  clone() {
    return new VariableFxStatusUpdateData(
      this.statusKey,
      this.isInitialize,
      this.isUserEntity,
      this.entityId,
      this.value,
      this.overrideMinValue,
      this.overrideMaxValue,
      this.extra.clone(),
    );
  }
  static parseVariableId(e) {
    let index = e.indexOf("|");
    return index < 0 ? "" : e.substr(index + 1);
  }
};
