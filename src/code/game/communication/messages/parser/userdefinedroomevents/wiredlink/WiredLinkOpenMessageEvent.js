var WiredLinkOpenMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkOpenMessageEvent");
  }
  constructor(e) {
    super(e, WiredLinkOpenMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkOpenMessageParser });
  }
};
