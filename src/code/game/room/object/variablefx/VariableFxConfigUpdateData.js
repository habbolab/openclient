var VariableFxConfigUpdateData = class {
  constructor(
    configId,
    isUserFx,
    showMode,
    showOnChangeMask,
    showOnMouseHover,
    showDuration,
    categoryId,
    variableFxStyleId,
    colorId,
    widthId,
    rendererId,
    defaultMinValue,
    defaultMaxValue,
    map,
  ) {
    this.configId = configId;
    this.isUserFx = isUserFx;
    this.showMode = showMode;
    this.showOnChangeMask = showOnChangeMask;
    this.showOnMouseHover = showOnMouseHover;
    this.showDuration = showDuration;
    this.categoryId = categoryId;
    this.variableFxStyleId = variableFxStyleId;
    this.colorId = colorId;
    this.widthId = widthId;
    this.rendererId = rendererId;
    this.defaultMinValue = defaultMinValue;
    this.defaultMaxValue = defaultMaxValue;
    this.extra = map ?? new HabboMap();
  }
  static {
    __name(this, "VariableFxConfigUpdateData");
  }
  extra;
};
