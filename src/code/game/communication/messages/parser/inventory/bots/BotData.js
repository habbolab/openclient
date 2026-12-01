var BotData = class {
  static {
    __name(this, "BotData");
  }
  _id;
  _name;
  _motto;
  _gender;
  _figure;
  constructor(e) {
    this._id = e.readInteger();
    this._name = e.readString();
    this._motto = e.readString();
    this._gender = e.readString();
    this._figure = e.readString();
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
  get motto() {
    return this._motto;
  }
  get gender() {
    return this._gender;
  }
  get figure() {
    return this._figure;
  }
};
