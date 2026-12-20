var ConfirmBreedingRequestParser = class {
  static {
    __name(this, "ConfirmBreedingRequestParser");
  }
  _nestId = 0;
  _pet1 = null;
  _pet2 = null;
  _rarityCategories = [];
  _resultPetType = 0;
  flush() {
    this._nestId = 0;
    if (this._pet1) {
      this._pet1.dispose();
      this._pet1 = null;
    }
    if (this._pet2) {
      this._pet2.dispose();
      this._pet2 = null;
    }
    for (let rarityCategory of this._rarityCategories) rarityCategory.dispose();
    this._rarityCategories = [];
    return true;
  }
  parse(wrapper) {
    this._nestId = wrapper.readInteger();
    this._pet1 = new BreedingPetInfo(wrapper);
    this._pet2 = new BreedingPetInfo(wrapper);
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._rarityCategories.push(new RarityCategoryData(wrapper));
    this._resultPetType = wrapper.readInteger();
    return true;
  }
  get nestId() {
    return this._nestId;
  }
  get pet1() {
    return this._pet1;
  }
  get pet2() {
    return this._pet2;
  }
  get rarityCategories() {
    return this._rarityCategories;
  }
  get resultPetType() {
    return this._resultPetType;
  }
};
