var BotSkillData = class {
  static {
    __name(this, "BotSkillData");
  }
  _id = 0;
  _data = "";
  constructor(wrapper) {
    this.parse(wrapper);
  }
  parse(wrapper) {
    this._id = wrapper.readInteger();
    this._data = wrapper.readString();
  }
  get id() {
    return this._id;
  }
  get data() {
    return this._data;
  }
};
