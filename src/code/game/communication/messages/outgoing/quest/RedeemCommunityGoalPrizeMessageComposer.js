var RedeemCommunityGoalPrizeMessageComposer = class {
  static {
    __name(this, "RedeemCommunityGoalPrizeMessageComposer");
  }
  _data = [];
  constructor(communityGoalId) {
    this._data.push(communityGoalId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
