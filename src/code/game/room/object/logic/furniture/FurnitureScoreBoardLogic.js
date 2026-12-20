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
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null) {
      this.updateScore(dataUpdateMessage.state);
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
  update(time) {
    super.update(time);
    if (this.object != null) {
      let state = this.object.getState(0);
      if (state !== this._score && time >= this._lastUpdate + this._scoreUpdateInterval) {
        let elapsed = time - this._lastUpdate;
        let steps = Math.trunc(elapsed / this._scoreUpdateInterval);
        let direction = 1;
        if (this._score < state) {
          direction = -1;
        }
        if (steps > direction * (this._score - state)) {
          steps = direction * (this._score - state);
        }
        this.object.setState(state + direction * steps, 0);
        this._lastUpdate = time - (elapsed - steps * this._scoreUpdateInterval);
      }
    }
  }
  updateScore(score) {
    this._score = score;
    let state = this.object?.getState(0) ?? 0;
    if (this._score !== state) {
      let difference = this._score - state;
      if (difference < 0) {
        difference = -difference;
      }
      if (difference * FurnitureScoreBoardLogic.UPDATE_INTERVAL > FurnitureScoreBoardLogic.MAX_UPDATE_TIME) {
        this._scoreUpdateInterval = Math.trunc(FurnitureScoreBoardLogic.MAX_UPDATE_TIME / difference);
      } else {
        this._scoreUpdateInterval = FurnitureScoreBoardLogic.UPDATE_INTERVAL;
      }
      this._lastUpdate = getTimer();
    }
  }
};
