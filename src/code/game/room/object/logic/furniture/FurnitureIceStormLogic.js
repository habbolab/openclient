var FurnitureIceStormLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureIceStormLogic");
  }
  _nextState = 0;
  _nextStateExtra = 0;
  _nextStateTimestamp = 0;
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage == null) return;
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (t != null) {
      this.processDelayedDataUpdate(t);
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
  update(e) {
    if (this._nextStateTimestamp > 0 && e >= this._nextStateTimestamp) {
      this._nextStateTimestamp = 0;
      let legacyStuffData = new LegacyStuffData();
      legacyStuffData.setString(String(this._nextState));
      super.processUpdateMessage(
        new RoomObjectDataUpdateMessage(this._nextState, legacyStuffData, this._nextStateExtra),
      );
    }
    super.update(e);
  }
  processDelayedDataUpdate(e) {
    let t = Math.floor(e.state / 1e3);
    let r = e.state % 1e3;
    if (r === 0) {
      this._nextStateTimestamp = 0;
      let legacyStuffData = new LegacyStuffData();
      legacyStuffData.setString(String(t));
      super.processUpdateMessage(new RoomObjectDataUpdateMessage(t, legacyStuffData, e.extra));
      return;
    }
    this._nextState = t;
    this._nextStateExtra = e.extra;
    this._nextStateTimestamp = this.lastUpdateTime + r;
  }
};
