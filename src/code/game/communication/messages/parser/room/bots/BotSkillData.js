var BotSkillData = class {
  static {
    __name(this, "BotSkillData");
  }
  _id = 0;
  _data = "";
  constructor(e) {
    this.parse(e);
  }
  parse(e) {
    this._id = e.readInteger();
    this._data = e.readString();
  }
  get id() {
    return this._id;
  }
  get data() {
    return this._data;
  }
};
