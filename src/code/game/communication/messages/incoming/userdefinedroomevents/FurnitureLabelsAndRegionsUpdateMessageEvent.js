var FurnitureLabelsAndRegionsUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurnitureLabelsAndRegionsUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, FurnitureLabelsAndRegionsUpdateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: FurnitureLabelsAndRegionsUpdateMessageParser });
  }
};
