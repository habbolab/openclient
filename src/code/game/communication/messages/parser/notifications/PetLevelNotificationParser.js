var PetLevelNotificationParser = class {
  static {
    __name(this, "PetLevelNotificationParser");
  }
  _petId = 0;
  _petName = "";
  _level = 0;
  _figureData = null;
  get petId() {
    return this._petId;
  }
  get petName() {
    return this._petName;
  }
  get level() {
    return this._level;
  }
  get figureData() {
    return this._figureData;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._petId = wrapper.readInteger();
    this._petName = wrapper.readString();
    this._level = wrapper.readInteger();
    this._figureData = new InventoryPetFigureData(wrapper);
    return true;
  }
};
