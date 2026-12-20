var WiredFurniHighlightMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniHighlightMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniHighlightMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredFurniHighlightMessageParser });
  }
};
