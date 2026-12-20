var WiredUserHighlightMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserHighlightMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredUserHighlightMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUserHighlightMessageParser });
  }
};
