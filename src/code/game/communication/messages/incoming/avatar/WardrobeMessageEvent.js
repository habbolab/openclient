var WardrobeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WardrobeMessageEvent");
  }
  static WARDROBE_DISABLED = 0;
  static WARDROBE_ENABLED = 1;
  constructor(e) {
    super(e, WardrobeMessageParser);
  }
  get outfits() {
    return this.getParser().outfits;
  }
  get state() {
    return this.getParser().state;
  }
  getParser() {
    return this._parser;
  }
};
