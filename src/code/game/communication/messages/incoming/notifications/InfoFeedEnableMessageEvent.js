var InfoFeedEnableMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InfoFeedEnableMessageEvent");
  }
  get enabled() {
    return this._parser.enabled;
  }
  constructor(callback) {
    super(callback, InfoFeedEnableMessageParser);
  }
};
