var WiredFurniHighlightMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniHighlightMessageEvent");
  }
  constructor(e) {
    super(e, WiredFurniHighlightMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredFurniHighlightMessageParser });
  }
};
