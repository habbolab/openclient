var BreedingPetInfo = class {
  static {
    __name(this, "BreedingPetInfo");
  }
  _webId;
  _name;
  _level;
  _figure;
  _owner;
  constructor(e) {
    this._webId = e.readInteger();
    this._name = e.readString();
    this._level = e.readInteger();
    this._figure = e.readString();
    this._owner = e.readString();
  }
  dispose() {
    this._webId = 0;
    this._name = "";
    this._level = 0;
    this._figure = "";
    this._owner = "";
  }
  get webId() {
    return this._webId;
  }
  get name() {
    return this._name;
  }
  get level() {
    return this._level;
  }
  get figure() {
    return this._figure;
  }
  get owner() {
    return this._owner;
  }
};
