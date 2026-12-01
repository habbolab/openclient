var IgnoreResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IgnoreResultMessageEvent");
  }
  constructor(e) {
    super(e, IgnoreResultMessageParser);
  }
  get result() {
    return this._parser.result;
  }
  get userId() {
    return this._parser.ignoredUserId;
  }
};
