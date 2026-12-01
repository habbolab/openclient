var WiredUserVisualizationStateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserVisualizationStateMessageEvent");
  }
  constructor(e) {
    super(e, WiredUserVisualizationStateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUserVisualizationStateMessageParser });
  }
};
