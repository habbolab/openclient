var BotData = class {
  static {
    __name(this, "BotData");
  }
  _id;
  _name;
  _motto;
  _gender;
  _figure;
  constructor(wrapper) {
    this._id = wrapper.readInteger();
    this._name = wrapper.readString();
    this._motto = wrapper.readString();
    this._gender = wrapper.readString();
    this._figure = wrapper.readString();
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
