var FurnitureVoteCounterLogic = class FurnitureVoteCounterLogic extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureVoteCounterLogic");
  }
  static UPDATE_INTERVAL = 33;
  static MAX_UPDATE_TIME = 1e3;
  _total = 0;
  _lastUpdate = 0;
  _voteUpdateInterval = FurnitureVoteCounterLogic.UPDATE_INTERVAL;
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    let voteResultData = dataUpdateMessage?.data instanceof VoteResultStuffData ? dataUpdateMessage.data : null;
    if (voteResultData != null) {
      this.updateTotal(voteResultData.result);
    }
  }
  update(time) {
    super.update(time);
    if (this.object != null) {
      let currentTotal = this.currentTotal;
      if (currentTotal !== this._total && time >= this._lastUpdate + this._voteUpdateInterval) {
        let elapsed = time - this._lastUpdate;
        let steps = Math.trunc(elapsed / this._voteUpdateInterval);
        let direction = 1;
        if (this._total < currentTotal) {
          direction = -1;
        }
        if (steps > direction * (this._total - currentTotal)) {
          steps = direction * (this._total - currentTotal);
        }
        this.object
          .getModelController()
          .setNumber(RoomObjectVariableEnum.FURNITURE_VOTE_COUNTER_COUNT, currentTotal + direction * steps);
        this._lastUpdate = time - (elapsed - steps * this._voteUpdateInterval);
      }
    }
  }
  get currentTotal() {
    return this.object?.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_VOTE_COUNTER_COUNT) ?? 0;
  }
  updateTotal(total) {
    this._total = total;
    if (this._lastUpdate === 0) {
      this.object?.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_VOTE_COUNTER_COUNT, total);
      this._lastUpdate = getTimer();
      return;
    }
    if (this._total !== this.currentTotal) {
      let difference = Math.abs(this._total - this.currentTotal);
      if (difference * FurnitureVoteCounterLogic.UPDATE_INTERVAL > FurnitureVoteCounterLogic.MAX_UPDATE_TIME) {
        this._voteUpdateInterval = Math.trunc(FurnitureVoteCounterLogic.MAX_UPDATE_TIME / difference);
      } else {
        this._voteUpdateInterval = FurnitureVoteCounterLogic.UPDATE_INTERVAL;
      }
      this._lastUpdate = getTimer();
    }
  }
};
