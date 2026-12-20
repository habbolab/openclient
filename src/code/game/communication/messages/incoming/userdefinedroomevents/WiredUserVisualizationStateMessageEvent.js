var WiredUserVisualizationStateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserVisualizationStateMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredUserVisualizationStateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUserVisualizationStateMessageParser });
  }
};
