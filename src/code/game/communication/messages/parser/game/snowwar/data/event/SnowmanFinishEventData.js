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
  parse(e) {
    this._snowmanGameObjectId = e.readInteger();
    this._outcome = parseSnowmanOutcome(e.readInteger());
    if (this._outcome === 0) throw new Error("SnowStorm finish event needs a terminal outcome.");
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.SNOWMAN_FINISH, SnowmanFinishEventData);
