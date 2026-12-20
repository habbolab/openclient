var PetRespectFailedParser = class {
  static {
    __name(this, "PetRespectFailedParser");
  }
  _requiredDays = 0;
  _avatarAgeInDays = 0;
  get requiredDays() {
    return this._requiredDays;
  }
  get avatarAgeInDays() {
    return this._avatarAgeInDays;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._requiredDays = wrapper.readInteger();
    this._avatarAgeInDays = wrapper.readInteger();
    return true;
  }
};
