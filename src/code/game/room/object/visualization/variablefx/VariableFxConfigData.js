var VariableFxConfigData = class VariableFxConfigData {
  constructor(e, t, r, a, s, o, d, c = null, f = -1, l = -1, b = -1) {
    this.category = e;
    this.style = t;
    this.renderer = r;
    this.width = a;
    this.color = s;
    this.defaultMinValue = o;
    this.defaultMaxValue = d;
    this.categoryId = f;
    this.variableFxStyleId = l;
    this.rendererId = b;
    this.extra = c ?? new HabboMap();
  }
  static {
    __name(this, "VariableFxConfigData");
  }
  rendererPrebake = null;
  extra;
  get stackOrder() {
    return Number(this.extra.getValue("stack_order")) | 0;
  }
  cloneForRenderer(e, t, r, a, s = null) {
    return new VariableFxConfigData(
      e,
      t,
      t,
      this.width,
      a,
      0,
      1,
      s ?? this.extra,
      this.categoryId,
      this.variableFxStyleId,
      r,
    );
  }
};
