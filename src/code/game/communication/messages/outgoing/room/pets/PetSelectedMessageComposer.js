var PetSelectedMessageComposer = class {
  static {
    __name(this, "PetSelectedMessageComposer");
  }
  constructor(e) {
    this._petId = e;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
