var PetRemovedFromInventoryParser = class {
  static {
    __name(this, "PetRemovedFromInventoryParser");
  }
  _petId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._petId = e.readInteger();
    return true;
  }
  get petId() {
    return this._petId;
  }
};
