var PetFigureUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetFigureUpdateEvent");
  }
  constructor(e) {
    super(e, PetFigureUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
