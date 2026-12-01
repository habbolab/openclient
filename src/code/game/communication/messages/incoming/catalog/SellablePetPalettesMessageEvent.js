var SellablePetPalettesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SellablePetPalettesMessageEvent");
  }
  constructor(e) {
    super(e, SellablePetPalettesParser);
  }
  getParser() {
    return this._parser;
  }
};
