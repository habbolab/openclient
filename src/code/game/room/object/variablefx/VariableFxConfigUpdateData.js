var VariableFxConfigUpdateData = class {
  constructor(e, t, r, a, s, o, d, c, f, l, b, _, u, p) {
    this.configId = e;
    this.isUserFx = t;
    this.showMode = r;
    this.showOnChangeMask = a;
    this.showOnMouseHover = s;
    this.showDuration = o;
    this.categoryId = d;
    this.variableFxStyleId = c;
    this.colorId = f;
    this.widthId = l;
    this.rendererId = b;
    this.defaultMinValue = _;
    this.defaultMaxValue = u;
    this.extra = p ?? new HabboMap();
  }
  static {
    __name(this, "VariableFxConfigUpdateData");
  }
  extra;
};
