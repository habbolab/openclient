var RenamePetComposer = class {
  static {
    __name(this, "RenamePetComposer");
  }
  constructor(petId, name) {
    this._petId = petId;
    this._name = name;
  }
  getMessageArray() {
    return [this._petId, this._name];
  }
  dispose() {}
};
