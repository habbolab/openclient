var VariableFxLogicConfig = class {
  constructor(configId, isUserFx, showMode, showOnChangeMask, showOnMouseHover, showDuration, updateId = 0) {
    this.configId = configId;
    this.isUserFx = isUserFx;
    this.showMode = showMode;
    this.showOnChangeMask = showOnChangeMask;
    this.showOnMouseHover = showOnMouseHover;
    this.showDuration = showDuration;
    this.updateId = updateId;
  }
  static {
    __name(this, "VariableFxLogicConfig");
  }
};
