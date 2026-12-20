var BotSkillListUpdateParser = class {
  static {
    __name(this, "BotSkillListUpdateParser");
  }
  _botId = -1;
  _skillList = [];
  get skillList() {
    return this._skillList;
  }
  get botId() {
    return this._botId;
  }
  flush() {
    this._botId = -1;
    this._skillList = [];
    return true;
  }
  parse(wrapper) {
    this._botId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._skillList.push(new BotSkillData(wrapper));
    return true;
  }
};
