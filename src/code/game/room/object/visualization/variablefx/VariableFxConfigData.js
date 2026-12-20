var VariableFxConfigData = class VariableFxConfigData {
  constructor(
    category,
    style,
    renderer,
    width,
    color,
    defaultMinValue,
    defaultMaxValue,
    map = null,
    categoryId = -1,
    variableFxStyleId = -1,
    rendererId = -1,
  ) {
    this.category = category;
    this.style = style;
    this.renderer = renderer;
    this.width = width;
    this.color = color;
    this.defaultMinValue = defaultMinValue;
    this.defaultMaxValue = defaultMaxValue;
    this.categoryId = categoryId;
    this.variableFxStyleId = variableFxStyleId;
    this.rendererId = rendererId;
    this.extra = map ?? new HabboMap();
  }
  static {
    __name(this, "VariableFxConfigData");
  }
  rendererPrebake = null;
  extra;
  get stackOrder() {
    return Number(this.extra.getValue("stack_order")) | 0;
  }
  cloneForRenderer(category, style, rendererId, color, map = null) {
    return new VariableFxConfigData(
      category,
      style,
      style,
      this.width,
      color,
      0,
      1,
      map ?? this.extra,
      this.categoryId,
      this.variableFxStyleId,
      rendererId,
    );
  }
};
