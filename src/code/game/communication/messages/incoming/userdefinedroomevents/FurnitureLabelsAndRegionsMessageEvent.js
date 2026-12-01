var FurnitureLabelsAndRegionsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurnitureLabelsAndRegionsMessageEvent");
  }
  constructor(e) {
    super(e, FurnitureLabelsAndRegionsMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: FurnitureLabelsAndRegionsMessageParser });
  }
};
