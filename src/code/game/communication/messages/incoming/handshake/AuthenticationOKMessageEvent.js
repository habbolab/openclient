var AuthenticationOKMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AuthenticationOKMessageEvent");
  }
  constructor(callback) {
    super(callback, AuthenticationOKMessageParser);
  }
  get suggestedLoginActions() {
    return this._parser.suggestedLoginActions;
  }
};
