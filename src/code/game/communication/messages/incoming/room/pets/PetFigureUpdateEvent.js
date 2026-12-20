var PetFigureUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetFigureUpdateEvent");
  }
  constructor(callback) {
    super(callback, PetFigureUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
