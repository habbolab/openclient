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
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    let r = t?.data instanceof VoteResultStuffData ? t.data : null;
    if (r != null) {
      this.updateTotal(r.result);
    }
  }
  update(e) {
    super.update(e);
    if (this.object != null) {
      let currentTotal = this.currentTotal;
      if (currentTotal !== this._total && e >= this._lastUpdate + this._voteUpdateInterval) {
        let r = e - this._lastUpdate;
        let a = Math.trunc(r / this._voteUpdateInterval);
        let s = 1;
        if (this._total < currentTotal) {
          s = -1;
        }
        if (a > s * (this._total - currentTotal)) {
          a = s * (this._total - currentTotal);
        }
        this.object
          .getModelController()
          .setNumber(RoomObjectVariableEnum.FURNITURE_VOTE_COUNTER_COUNT, currentTotal + s * a);
        this._lastUpdate = e - (r - a * this._voteUpdateInterval);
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
      let t = Math.abs(this._total - this.currentTotal);
      if (t * FurnitureVoteCounterLogic.UPDATE_INTERVAL > FurnitureVoteCounterLogic.MAX_UPDATE_TIME) {
        this._voteUpdateInterval = Math.trunc(FurnitureVoteCounterLogic.MAX_UPDATE_TIME / t);
      } else {
        this._voteUpdateInterval = FurnitureVoteCounterLogic.UPDATE_INTERVAL;
      }
      this._lastUpdate = getTimer();
    }
  }
};
