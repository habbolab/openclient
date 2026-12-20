var FurniListRemoveEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurniListRemoveEvent");
  }
  constructor(callback) {
    super(callback, FurniListRemoveParser);
  }
  getParser() {
    return this._parser;
  }
};
