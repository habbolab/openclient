var BreedingPetInfo = class {
  static {
    __name(this, "BreedingPetInfo");
  }
  _webId;
  _name;
  _level;
  _figure;
  _owner;
  constructor(wrapper) {
    this._webId = wrapper.readInteger();
    this._name = wrapper.readString();
    this._level = wrapper.readInteger();
    this._figure = wrapper.readString();
    this._owner = wrapper.readString();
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
