var IIDWiredMenuController = class extends CoreMessageEvent {
  static {
    __name(this, "IIDWiredMenuController");
  }
  constructor(e) {
    super(e, WiredFurniVisualizationStateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredFurniVisualizationStateMessageParser });
  }
};
