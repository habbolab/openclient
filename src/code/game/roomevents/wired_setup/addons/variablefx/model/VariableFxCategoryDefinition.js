var VariableFxCategoryDefinition = class {
  constructor(e, t, r) {
    this.id = e;
    this.runtimeCategory = t;
    this.styles = r;
  }
  static {
    __name(this, "VariableFxCategoryDefinition");
  }
  getStyle(e) {
    for (let t of this.styles) if (t.id === e) return t;
    return this.styles[0];
  }
};
