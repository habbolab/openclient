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
  parse(e) {
    this._botId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._skillList.push(new BotSkillData(e));
    return true;
  }
};
