var PetSelectedMessageComposer = class {
  static {
    __name(this, "PetSelectedMessageComposer");
  }
  constructor(petId) {
    this._petId = petId;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
