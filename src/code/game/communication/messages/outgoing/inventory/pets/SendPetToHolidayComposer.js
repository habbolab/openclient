var SendPetToHolidayComposer = class {
  static {
    __name(this, "SendPetToHolidayComposer");
  }
  constructor(petId) {
    this._petId = petId;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
