var FurnitureLabelsAndRegionsUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurnitureLabelsAndRegionsUpdateMessageEvent");
  }
  constructor(e) {
    super(e, FurnitureLabelsAndRegionsUpdateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: FurnitureLabelsAndRegionsUpdateMessageParser });
  }
};
