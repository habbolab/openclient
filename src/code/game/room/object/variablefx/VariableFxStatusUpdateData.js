var VariableFxStatusUpdateData = class VariableFxStatusUpdateData {
  constructor(e, t, r, a, s, o, d, c) {
    this.statusKey = e;
    this.isInitialize = t;
    this.isUserEntity = r;
    this.entityId = a;
    this.value = s;
    this.overrideMinValue = o;
    this.overrideMaxValue = d;
    this.configId = VariableFxStatusUpdateData.parseConfigId(e);
    this.variableId = VariableFxStatusUpdateData.parseVariableId(e);
    this.extra = c ?? new HabboMap();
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
    let t = e.indexOf("|");
    return t < 0 ? "" : e.substr(t + 1);
  }
};
