var CommunityGoalVoteMessageComposer = class {
  static {
    __name(this, "CommunityGoalVoteMessageComposer");
  }
  constructor(voteOption) {
    this._voteOption = voteOption;
  }
  dispose() {}
  getMessageArray() {
    return [this._voteOption];
  }
};
