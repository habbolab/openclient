var FurniListInvalidateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListInvalidateEvent");
  }
  constructor(callback) {
    super(callback, FurniListInvalidateParser);
  }
  getParser() {
    return this._parser;
  }
};
