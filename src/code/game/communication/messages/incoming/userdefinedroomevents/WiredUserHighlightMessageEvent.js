var WiredUserHighlightMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserHighlightMessageEvent");
  }
  constructor(e) {
    super(e, WiredUserHighlightMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUserHighlightMessageParser });
  }
};
