var FurnitureVoteMajorityLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureVoteMajorityLogic");
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    let voteResultData = dataUpdateMessage?.data instanceof VoteResultStuffData ? dataUpdateMessage.data : null;
    if (voteResultData != null && this.object != null) {
      this.object
        .getModelController()
        .setNumber(RoomObjectVariableEnum.FURNITURE_VOTE_MAJORITY_RESULT, voteResultData.result);
    }
  }
};
