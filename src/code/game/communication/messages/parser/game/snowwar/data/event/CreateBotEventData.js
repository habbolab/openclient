var CreateBotEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "CreateBotEventData");
  }
  _human = null;
  get human() {
    if (this._human == null) throw new Error("SnowStorm bot event has not been parsed.");
    return this._human;
  }
  parse(e) {
    let t = e.readInteger();
    let r = e.readInteger();
    if (t !== SnowWarGameObjectData.OBJECT_TYPE_HUMAN)
      throw new Error(`Invalid SnowStorm bot object type: ${String(t)}`);
    let humanGameObjectData = new HumanGameObjectData(t, r);
    humanGameObjectData.parse(e);
    if (humanGameObjectData.isBot !== 1 || humanGameObjectData.userId !== 0 || humanGameObjectData.team !== 2)
      throw new Error("SnowStorm bot must be an accountless enemy.");
    this._human = humanGameObjectData;
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.CREATE_BOT, CreateBotEventData);
