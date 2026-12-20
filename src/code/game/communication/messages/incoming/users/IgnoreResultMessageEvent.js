var IgnoreResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IgnoreResultMessageEvent");
  }
  constructor(callback) {
    super(callback, IgnoreResultMessageParser);
  }
  get result() {
    return this._parser.result;
  }
  get userId() {
    return this._parser.ignoredUserId;
  }
};
