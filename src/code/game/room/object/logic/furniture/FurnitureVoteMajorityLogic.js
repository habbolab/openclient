var FurnitureVoteMajorityLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureVoteMajorityLogic");
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    let r = t?.data instanceof VoteResultStuffData ? t.data : null;
    if (r != null && this.object != null) {
      this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_VOTE_MAJORITY_RESULT, r.result);
    }
  }
};
