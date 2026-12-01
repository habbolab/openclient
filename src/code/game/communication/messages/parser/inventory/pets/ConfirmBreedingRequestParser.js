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
    for (let e of this._rarityCategories) e.dispose();
    this._rarityCategories = [];
    return true;
  }
  parse(e) {
    this._nestId = e.readInteger();
    this._pet1 = new BreedingPetInfo(e);
    this._pet2 = new BreedingPetInfo(e);
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._rarityCategories.push(new RarityCategoryData(e));
    this._resultPetType = e.readInteger();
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
