var SendPetToHolidayComposer = class {
  static {
    __name(this, "SendPetToHolidayComposer");
  }
  constructor(e) {
    this._petId = e;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
