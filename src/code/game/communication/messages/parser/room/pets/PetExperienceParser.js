var PetExperienceParser = class {
  static {
    __name(this, "PetExperienceParser");
  }
  _petId = -1;
  _petRoomIndex = -1;
  _gainedExperience = 0;
  get petId() {
    return this._petId;
  }
  get petRoomIndex() {
    return this._petRoomIndex;
  }
  get gainedExperience() {
    return this._gainedExperience;
  }
  flush() {
    return true;
  }
  parse(e) {
    return e
      ? ((this._petId = e.readInteger()),
        (this._petRoomIndex = e.readInteger()),
        (this._gainedExperience = e.readInteger()),
        true)
      : false;
  }
};
