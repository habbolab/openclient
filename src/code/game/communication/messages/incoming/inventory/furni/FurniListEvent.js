var FurniListEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListEvent");
  }
  constructor(callback) {
    super(callback, FurniListParser);
  }
  getParser() {
    return this._parser;
  }
};
