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
  parse(e) {
    this._requiredDays = e.readInteger();
    this._avatarAgeInDays = e.readInteger();
    return true;
  }
};
