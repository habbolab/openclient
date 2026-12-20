var SendPetToHolidayResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SendPetToHolidayResultEvent");
  }
  constructor(callback) {
    super(callback, SendPetToHolidayResultParser);
  }
  getParser() {
    return this._parser;
  }
};
