var VariableFxLogicStatus = class {
  constructor(e, t, r, a, s, o, d, c) {
    this.configId = e;
    this.variableId = t;
    this.value = r;
    this.overrideMinValue = a;
    this.overrideMaxValue = s;
    this.isInitialize = d;
    this.extra = o ?? new HabboMap();
    this.createdAt = c;
    this.updatedAt = c;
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
