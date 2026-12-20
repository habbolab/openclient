var VariableFxCategoryDefinition = class {
  constructor(id, runtimeCategory, styles) {
    this.id = id;
    this.runtimeCategory = runtimeCategory;
    this.styles = styles;
  }
  static {
    __name(this, "VariableFxCategoryDefinition");
  }
  getStyle(styleId) {
    for (let style of this.styles) if (style.id === styleId) return style;
    return this.styles[0];
  }
};
