var PetHolidayCreditValueEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetHolidayCreditValueEvent");
  }
  constructor(callback) {
    super(callback, PetHolidayCreditValueParser);
  }
  getParser() {
    return this._parser;
  }
};
