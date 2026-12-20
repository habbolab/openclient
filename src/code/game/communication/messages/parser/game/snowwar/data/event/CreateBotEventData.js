var CreateBotEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "CreateBotEventData");
  }
  _human = null;
  get human() {
    if (this._human == null) throw new Error("SnowStorm bot event has not been parsed.");
    return this._human;
  }
  parse(wrapper) {
    let objectType = wrapper.readInteger();
    let objectId = wrapper.readInteger();
    if (objectType !== SnowWarGameObjectData.OBJECT_TYPE_HUMAN)
      throw new Error(`Invalid SnowStorm bot object type: ${String(objectType)}`);
    let humanGameObjectData = new HumanGameObjectData(objectType, objectId);
    humanGameObjectData.parse(wrapper);
    if (humanGameObjectData.isBot !== 1 || humanGameObjectData.userId !== 0 || humanGameObjectData.team !== 2)
      throw new Error("SnowStorm bot must be an accountless enemy.");
    this._human = humanGameObjectData;
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.CREATE_BOT, CreateBotEventData);
