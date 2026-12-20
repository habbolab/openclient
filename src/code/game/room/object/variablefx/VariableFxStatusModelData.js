var VariableFxStatusModelData = class VariableFxStatusModelData {
  constructor(updateId, statusesByConfig) {
    this.updateId = updateId;
    this.statusesByConfig = statusesByConfig;
  }
  static {
    __name(this, "VariableFxStatusModelData");
  }
  clone() {
    let habboMap = new HabboMap();
    for (let configId of this.statusesByConfig.getKeys()) {
      let value = this.statusesByConfig.getValue(configId);
      let habboMap2 = new HabboMap();
      for (let variableId of value.getKeys()) habboMap2.add(variableId, value.getValue(variableId).clone());
      habboMap.add(configId, habboMap2);
    }
    return new VariableFxStatusModelData(this.updateId, habboMap);
  }
  dispose() {
    if (this.statusesByConfig != null) {
      for (let statuses of this.statusesByConfig.getValues()) {
        for (let status of statuses.getValues()) status.dispose();
        statuses.dispose();
      }
      this.statusesByConfig.dispose();
      this.statusesByConfig = null;
    }
  }
};
