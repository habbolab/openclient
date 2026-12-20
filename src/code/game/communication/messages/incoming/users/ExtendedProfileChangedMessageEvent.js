var ExtendedProfileChangedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ExtendedProfileChangedMessageEvent");
  }
  constructor(callback) {
    super(callback, ExtendedProfileChangedMessageParser);
  }
  get userId() {
    return this._parser.userId;
  }
};
