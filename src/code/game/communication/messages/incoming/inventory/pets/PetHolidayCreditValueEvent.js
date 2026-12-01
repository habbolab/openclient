var PetHolidayCreditValueEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PetHolidayCreditValueEvent");
  }
  constructor(e) {
    super(e, PetHolidayCreditValueParser);
  }
  getParser() {
    return this._parser;
  }
};
