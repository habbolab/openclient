var FurnitureScoreBoardLogic = class FurnitureScoreBoardLogic extends FurnitureLogic {
  static {
    __name(this, "FurnitureScoreBoardLogic");
  }
  static UPDATE_INTERVAL = 50;
  static MAX_UPDATE_TIME = 3e3;
  _score = 0;
  _lastUpdate = 0;
  _scoreUpdateInterval = FurnitureScoreBoardLogic.UPDATE_INTERVAL;
  processUpdateMessage(roomObjectUpdateMessage) {
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (t != null) {
      this.updateScore(t.state);
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
  update(e) {
    super.update(e);
    if (this.object != null) {
      let state = this.object.getState(0);
      if (state !== this._score && e >= this._lastUpdate + this._scoreUpdateInterval) {
        let r = e - this._lastUpdate;
        let a = Math.trunc(r / this._scoreUpdateInterval);
        let s = 1;
        if (this._score < state) {
          s = -1;
        }
        if (a > s * (this._score - state)) {
          a = s * (this._score - state);
        }
        this.object.setState(state + s * a, 0);
        this._lastUpdate = e - (r - a * this._scoreUpdateInterval);
      }
    }
  }
  updateScore(score) {
    this._score = score;
    let state = this.object?.getState(0) ?? 0;
    if (this._score !== state) {
      let r = this._score - state;
      if (r < 0) {
        r = -r;
      }
      if (r * FurnitureScoreBoardLogic.UPDATE_INTERVAL > FurnitureScoreBoardLogic.MAX_UPDATE_TIME) {
        this._scoreUpdateInterval = Math.trunc(FurnitureScoreBoardLogic.MAX_UPDATE_TIME / r);
      } else {
        this._scoreUpdateInterval = FurnitureScoreBoardLogic.UPDATE_INTERVAL;
      }
      this._lastUpdate = getTimer();
    }
  }
};
