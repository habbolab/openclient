var IsBadgeRequestFulfilledEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IsBadgeRequestFulfilledEvent");
  }
  constructor(callback) {
    super(callback, IsBadgeRequestFulfilledParser);
  }
  getParser() {
    return this._parser;
  }
};
