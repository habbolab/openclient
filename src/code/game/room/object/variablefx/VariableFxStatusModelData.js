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
    for (let t of this.statusesByConfig.getKeys()) {
      let value = this.statusesByConfig.getValue(t);
      let habboMap2 = new HabboMap();
      for (let s of value.getKeys()) habboMap2.add(s, value.getValue(s).clone());
      habboMap.add(t, habboMap2);
    }
    return new VariableFxStatusModelData(this.updateId, habboMap);
  }
  dispose() {
    if (this.statusesByConfig != null) {
      for (let e of this.statusesByConfig.getValues()) {
        for (let t of e.getValues()) t.dispose();
        e.dispose();
      }
      this.statusesByConfig.dispose();
      this.statusesByConfig = null;
    }
  }
};
