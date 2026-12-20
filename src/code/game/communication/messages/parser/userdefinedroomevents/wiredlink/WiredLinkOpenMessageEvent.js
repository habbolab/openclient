var WiredLinkOpenMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkOpenMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredLinkOpenMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkOpenMessageParser });
  }
};
