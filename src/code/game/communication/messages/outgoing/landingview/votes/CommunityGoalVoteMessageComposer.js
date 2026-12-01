var CommunityGoalVoteMessageComposer = class {
  static {
    __name(this, "CommunityGoalVoteMessageComposer");
  }
  constructor(e) {
    this._voteOption = e;
  }
  dispose() {}
  getMessageArray() {
    return [this._voteOption];
  }
};
