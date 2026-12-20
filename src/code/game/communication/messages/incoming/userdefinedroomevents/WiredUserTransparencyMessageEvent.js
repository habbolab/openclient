var WiredUserTransparencyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserTransparencyMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredUserTransparencyMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUserTransparencyMessageParser });
  }
};
