var WiredUiInputResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiInputResultMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredUiInputResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiInputResultMessageParser });
  }
};
