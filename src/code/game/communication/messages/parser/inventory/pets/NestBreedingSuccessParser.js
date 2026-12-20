var NestBreedingSuccessParser = class {
  static {
    __name(this, "NestBreedingSuccessParser");
  }
  _rarityCategory = -1;
  _petId = -1;
  flush() {
    this._petId = -1;
    this._rarityCategory = -1;
    return true;
  }
  parse(wrapper) {
    this._petId = wrapper.readInteger();
    this._rarityCategory = wrapper.readInteger();
    return true;
  }
  get rarityCategory() {
    return this._rarityCategory;
  }
  get petId() {
    return this._petId;
  }
};
