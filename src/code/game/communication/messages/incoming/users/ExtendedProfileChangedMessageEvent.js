var ExtendedProfileChangedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ExtendedProfileChangedMessageEvent");
  }
  constructor(e) {
    super(e, ExtendedProfileChangedMessageParser);
  }
  get userId() {
    return this._parser.userId;
  }
};
