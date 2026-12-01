var HotelMergeNameChangeEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HotelMergeNameChangeEvent");
  }
  constructor(e) {
    super(e, HotelMergeNameChangeParser);
  }
  getParser() {
    return this._parser;
  }
};
