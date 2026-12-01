var FurniListInvalidateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListInvalidateEvent");
  }
  constructor(e) {
    super(e, FurniListInvalidateParser);
  }
  getParser() {
    return this._parser;
  }
};
