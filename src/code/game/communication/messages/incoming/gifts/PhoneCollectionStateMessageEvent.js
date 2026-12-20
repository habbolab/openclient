var PhoneCollectionStateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PhoneCollectionStateMessageEvent");
  }
  constructor(callback) {
    super(callback, PhoneCollectionStateParser);
  }
  getParser() {
    return this._parser;
  }
};
