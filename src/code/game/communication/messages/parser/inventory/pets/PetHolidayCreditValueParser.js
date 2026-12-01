var PetHolidayCreditValueParser = class {
  static {
    __name(this, "PetHolidayCreditValueParser");
  }
  _petHolidayCreditValue = 0;
  get petHolidayCreditValue() {
    return this._petHolidayCreditValue;
  }
  flush() {
    this._petHolidayCreditValue = 0;
    return true;
  }
  parse(e) {
    this._petHolidayCreditValue = e.readInteger();
    return true;
  }
};
