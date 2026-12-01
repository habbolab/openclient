var RemovePetFromFlatMessageComposer = class {
  static {
    __name(this, "RemovePetFromFlatMessageComposer");
  }
  constructor(e) {
    this._petId = e;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
