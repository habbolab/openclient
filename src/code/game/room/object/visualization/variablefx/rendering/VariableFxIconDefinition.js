var VariableFxIconDefinition = class {
  constructor(name, assetName, offsetX = 0, offsetY = 0) {
    this.name = name;
    this.assetName = assetName;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
    this.offsetX |= 0;
    this.offsetY |= 0;
  }
  static {
    __name(this, "VariableFxIconDefinition");
  }
};
