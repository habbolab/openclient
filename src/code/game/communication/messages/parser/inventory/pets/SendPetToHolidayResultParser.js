var SendPetToHolidayResultParser = class {
  static {
    __name(this, "SendPetToHolidayResultParser");
  }
  _petId = 0;
  _success = false;
  get petId() {
    return this._petId;
  }
  get success() {
    return this._success;
  }
  flush() {
    this._petId = 0;
    this._success = false;
    return true;
  }
  parse(wrapper) {
    this._petId = wrapper.readInteger();
    this._success = wrapper.readBoolean();
    return true;
  }
};
