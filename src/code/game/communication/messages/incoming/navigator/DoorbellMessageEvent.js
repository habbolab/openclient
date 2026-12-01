var DoorbellMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DoorbellMessageEvent");
  }
  constructor(e) {
    super(e, DoorbellMessageParser);
  }
  get userName() {
    return this._parser.userName;
  }
};
