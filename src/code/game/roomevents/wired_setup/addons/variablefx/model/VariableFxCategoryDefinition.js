var VariableFxCategoryDefinition = class {
  constructor(e, runtimeCategory, styles) {
    this.id = e;
    this.runtimeCategory = runtimeCategory;
    this.styles = styles;
  }
  static {
    __name(this, "VariableFxCategoryDefinition");
  }
  getStyle(e) {
    for (let t of this.styles) if (t.id === e) return t;
    return this.styles[0];
  }
};
