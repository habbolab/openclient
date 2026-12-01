var FurnitureIceStormLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureIceStormLogic");
  }
  _nextState = 0;
  _nextStateExtra = 0;
  _nextStateTimestamp = 0;
  processUpdateMessage(e) {
    if (e == null) return;
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (t != null) {
      this.processDelayedDataUpdate(t);
      return;
    }
    super.processUpdateMessage(e);
  }
  update(e) {
    if (this._nextStateTimestamp > 0 && e >= this._nextStateTimestamp) {
      this._nextStateTimestamp = 0;
      let t = new LegacyStuffData();
      t.setString(String(this._nextState));
      super.processUpdateMessage(new RoomObjectDataUpdateMessage(this._nextState, t, this._nextStateExtra));
    }
    super.update(e);
  }
  processDelayedDataUpdate(e) {
    let t = Math.floor(e.state / 1e3);
    let r = e.state % 1e3;
    if (r === 0) {
      this._nextStateTimestamp = 0;
      let a = new LegacyStuffData();
      a.setString(String(t));
      super.processUpdateMessage(new RoomObjectDataUpdateMessage(t, a, e.extra));
      return;
    }
    this._nextState = t;
    this._nextStateExtra = e.extra;
    this._nextStateTimestamp = this.lastUpdateTime + r;
  }
};
