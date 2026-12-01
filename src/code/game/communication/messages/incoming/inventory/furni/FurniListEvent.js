var FurniListEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListEvent");
  }
  constructor(e) {
    super(e, FurniListParser);
  }
  getParser() {
    return this._parser;
  }
};
