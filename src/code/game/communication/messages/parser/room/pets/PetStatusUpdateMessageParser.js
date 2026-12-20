var PetStatusUpdateMessageParser = class {
  static {
    __name(this, "PetStatusUpdateMessageParser");
  }
  _roomIndex = 0;
  _petId = 0;
  _canBreed = false;
  _canHarvest = false;
  _canRevive = false;
  _hasBreedingPermission = false;
  get roomIndex() {
    return this._roomIndex;
  }
  get petId() {
    return this._petId;
  }
  get canBreed() {
    return this._canBreed;
  }
  get canHarvest() {
    return this._canHarvest;
  }
  get canRevive() {
    return this._canRevive;
  }
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._roomIndex = wrapper.readInteger();
    this._petId = wrapper.readInteger();
    this._canBreed = wrapper.readBoolean();
    this._canHarvest = wrapper.readBoolean();
    this._canRevive = wrapper.readBoolean();
    this._hasBreedingPermission = wrapper.readBoolean();
    return true;
  }
};
