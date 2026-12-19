var WiredUiInputResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiInputResultMessageEvent");
  }
  constructor(e) {
    super(e, WiredUiInputResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiInputResultMessageParser });
  }
};
