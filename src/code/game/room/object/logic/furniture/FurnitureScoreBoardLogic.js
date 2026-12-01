var FurnitureScoreBoardLogic = class FurnitureScoreBoardLogic extends FurnitureLogic {
  static {
    __name(this, "FurnitureScoreBoardLogic");
  }
  static UPDATE_INTERVAL = 50;
  static MAX_UPDATE_TIME = 3e3;
  _score = 0;
  _lastUpdate = 0;
  _scoreUpdateInterval = FurnitureScoreBoardLogic.UPDATE_INTERVAL;
  processUpdateMessage(e) {
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (t != null) {
      this.updateScore(t.state);
      return;
    }
    super.processUpdateMessage(e);
  }
  update(e) {
    super.update(e);
    if (this.object != null) {
      let t = this.object.getState(0);
      if (t !== this._score && e >= this._lastUpdate + this._scoreUpdateInterval) {
        let r = e - this._lastUpdate;
        let a = Math.trunc(r / this._scoreUpdateInterval);
        let s = 1;
        if (this._score < t) {
          s = -1;
        }
        if (a > s * (this._score - t)) {
          a = s * (this._score - t);
        }
        this.object.setState(t + s * a, 0);
        this._lastUpdate = e - (r - a * this._scoreUpdateInterval);
      }
    }
  }
  updateScore(e) {
    this._score = e;
    let t = this.object?.getState(0) ?? 0;
    if (this._score !== t) {
      let r = this._score - t;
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
