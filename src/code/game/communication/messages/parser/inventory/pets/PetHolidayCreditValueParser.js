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
  parse(wrapper) {
    this._petHolidayCreditValue = wrapper.readInteger();
    return true;
  }
};
