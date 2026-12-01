var VariableFxStatusModelData = class VariableFxStatusModelData {
  constructor(e, t) {
    this.updateId = e;
    this.statusesByConfig = t;
  }
  static {
    __name(this, "VariableFxStatusModelData");
  }
  clone() {
    let e = new HabboMap();
    for (let t of this.statusesByConfig.getKeys()) {
      let r = this.statusesByConfig.getValue(t);
      let a = new HabboMap();
      for (let s of r.getKeys()) a.add(s, r.getValue(s).clone());
      e.add(t, a);
    }
    return new VariableFxStatusModelData(this.updateId, e);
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
