var SnowmanFinishEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "SnowmanFinishEventData");
  }
  _snowmanGameObjectId = 0;
  _outcome = 0;
  get snowmanGameObjectId() {
    return this._snowmanGameObjectId;
  }
  get outcome() {
    return this._outcome;
  }
  parse(wrapper) {
    this._snowmanGameObjectId = wrapper.readInteger();
    this._outcome = parseSnowmanOutcome(wrapper.readInteger());
    if (this._outcome === 0) throw new Error("SnowStorm finish event needs a terminal outcome.");
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.SNOWMAN_FINISH, SnowmanFinishEventData);
