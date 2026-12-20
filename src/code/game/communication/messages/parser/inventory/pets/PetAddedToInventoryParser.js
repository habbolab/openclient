var PetAddedToInventoryParser = class {
  static {
    __name(this, "PetAddedToInventoryParser");
  }
  _pet = null;
  _openInventory = false;
  flush() {
    this._pet = null;
    return true;
  }
  parse(wrapper) {
    this._pet = new PetData(wrapper);
    this._openInventory = wrapper.readBoolean();
    return true;
  }
  get pet() {
    return this._pet;
  }
  openInventory() {
    return this._openInventory;
  }
};
