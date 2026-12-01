var PhoneCollectionStateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PhoneCollectionStateMessageEvent");
  }
  constructor(e) {
    super(e, PhoneCollectionStateParser);
  }
  getParser() {
    return this._parser;
  }
};
