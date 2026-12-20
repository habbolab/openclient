var PetRemovedFromInventoryParser = class {
  static {
    __name(this, "PetRemovedFromInventoryParser");
  }
  _petId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._petId = wrapper.readInteger();
    return true;
  }
  get petId() {
    return this._petId;
  }
};
