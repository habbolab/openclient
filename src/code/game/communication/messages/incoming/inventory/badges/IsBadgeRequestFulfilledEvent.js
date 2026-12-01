var IsBadgeRequestFulfilledEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IsBadgeRequestFulfilledEvent");
  }
  constructor(e) {
    super(e, IsBadgeRequestFulfilledParser);
  }
  getParser() {
    return this._parser;
  }
};
