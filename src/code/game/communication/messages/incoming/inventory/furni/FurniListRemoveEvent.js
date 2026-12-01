var FurniListRemoveEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListRemoveEvent");
  }
  constructor(e) {
    super(e, FurniListRemoveParser);
  }
  getParser() {
    return this._parser;
  }
};
