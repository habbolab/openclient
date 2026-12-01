var VariableFxRendererContext = class {
  constructor(e, t, r, a, s, o, d = null) {
    this.assetProvider = e;
    this.config = t;
    this.status = r;
    this.effectiveMinValue = a;
    this.effectiveMaxValue = s;
    this.progress = o;
    this.rendererRegistry = d;
  }
  static {
    __name(this, "VariableFxRendererContext");
  }
};
