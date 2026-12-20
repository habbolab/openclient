var DoorbellMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DoorbellMessageEvent");
  }
  constructor(callback) {
    super(callback, DoorbellMessageParser);
  }
  get userName() {
    return this._parser.userName;
  }
};
