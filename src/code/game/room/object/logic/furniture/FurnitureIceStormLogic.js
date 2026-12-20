var FurnitureIceStormLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureIceStormLogic");
  }
  _nextState = 0;
  _nextStateExtra = 0;
  _nextStateTimestamp = 0;
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage == null) return;
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null) {
      this.processDelayedDataUpdate(dataUpdateMessage);
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
  update(time) {
    if (this._nextStateTimestamp > 0 && time >= this._nextStateTimestamp) {
      this._nextStateTimestamp = 0;
      let legacyStuffData = new LegacyStuffData();
      legacyStuffData.setString(String(this._nextState));
      super.processUpdateMessage(
        new RoomObjectDataUpdateMessage(this._nextState, legacyStuffData, this._nextStateExtra),
      );
    }
    super.update(time);
  }
  processDelayedDataUpdate(dataUpdateMessage) {
    let state = Math.floor(dataUpdateMessage.state / 1e3);
    let delay = dataUpdateMessage.state % 1e3;
    if (delay === 0) {
      this._nextStateTimestamp = 0;
      let legacyStuffData = new LegacyStuffData();
      legacyStuffData.setString(String(state));
      super.processUpdateMessage(new RoomObjectDataUpdateMessage(state, legacyStuffData, dataUpdateMessage.extra));
      return;
    }
    this._nextState = state;
    this._nextStateExtra = dataUpdateMessage.extra;
    this._nextStateTimestamp = this.lastUpdateTime + delay;
  }
};
