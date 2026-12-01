var WiredUserTransparencyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserTransparencyMessageEvent");
  }
  constructor(e) {
    super(e, WiredUserTransparencyMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUserTransparencyMessageParser });
  }
};
