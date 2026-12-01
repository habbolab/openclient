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
  parse(e) {
    this._roomIndex = e.readInteger();
    this._petId = e.readInteger();
    this._canBreed = e.readBoolean();
    this._canHarvest = e.readBoolean();
    this._canRevive = e.readBoolean();
    this._hasBreedingPermission = e.readBoolean();
    return true;
  }
};
