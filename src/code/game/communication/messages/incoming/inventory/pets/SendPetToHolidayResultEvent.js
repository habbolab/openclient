var SendPetToHolidayResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SendPetToHolidayResultEvent");
  }
  constructor(e) {
    super(e, SendPetToHolidayResultParser);
  }
  getParser() {
    return this._parser;
  }
};
