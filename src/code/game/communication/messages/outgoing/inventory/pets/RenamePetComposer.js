var RenamePetComposer = class {
  static {
    __name(this, "RenamePetComposer");
  }
  constructor(e, t) {
    this._petId = e;
    this._name = t;
  }
  getMessageArray() {
    return [this._petId, this._name];
  }
  dispose() {}
};
