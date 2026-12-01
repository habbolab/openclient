var WiredFurniVisualizationStateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniVisualizationStateMessageEvent");
  }
  constructor(e) {
    super(e, WiredFurniVisualizationStateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredFurniVisualizationStateMessageParser });
  }
};
