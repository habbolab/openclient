var AuthenticationOKMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AuthenticationOKMessageEvent");
  }
  constructor(e) {
    super(e, AuthenticationOKMessageParser);
  }
  get suggestedLoginActions() {
    return this._parser.suggestedLoginActions;
  }
};
