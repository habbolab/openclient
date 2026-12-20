var SellablePetPalettesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SellablePetPalettesMessageEvent");
  }
  constructor(callback) {
    super(callback, SellablePetPalettesParser);
  }
  getParser() {
    return this._parser;
  }
};
