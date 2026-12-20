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
  parse(wrapper) {
    return wrapper
      ? ((this._petId = wrapper.readInteger()),
        (this._petRoomIndex = wrapper.readInteger()),
        (this._gainedExperience = wrapper.readInteger()),
        true)
      : false;
  }
};
