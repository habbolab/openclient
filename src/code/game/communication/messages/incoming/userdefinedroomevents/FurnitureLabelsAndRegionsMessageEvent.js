var FurnitureLabelsAndRegionsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurnitureLabelsAndRegionsMessageEvent");
  }
  constructor(callback) {
    super(callback, FurnitureLabelsAndRegionsMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: FurnitureLabelsAndRegionsMessageParser });
  }
};
