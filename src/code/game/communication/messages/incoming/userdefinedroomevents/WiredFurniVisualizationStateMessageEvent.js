var WiredFurniVisualizationStateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniVisualizationStateMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniVisualizationStateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredFurniVisualizationStateMessageParser });
  }
};
