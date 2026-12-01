var TitledNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TitledNotificationMessageEvent");
  }
  constructor(e) {
    super(e, TitledNotificationMessageParser);
  }
  get title() {
    return this._parser.title;
  }
  get message() {
    return this._parser.message;
  }
  get parameters() {
    return this._parser.parameters;
  }
};
