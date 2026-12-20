var HotelMergeNameChangeEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HotelMergeNameChangeEvent");
  }
  constructor(callback) {
    super(callback, HotelMergeNameChangeParser);
  }
  getParser() {
    return this._parser;
  }
};
