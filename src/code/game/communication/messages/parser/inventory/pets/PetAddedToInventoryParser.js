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
  parse(e) {
    this._pet = new PetData(e);
    this._openInventory = e.readBoolean();
    return true;
  }
  get pet() {
    return this._pet;
  }
  openInventory() {
    return this._openInventory;
  }
};
