var RewardTrackClaimResultMessageParser = class {
  static {
    __name(this, "RewardTrackClaimResultMessageParser");
  }
  static SUCCESS = 0;
  static DISABLED = 1;
  static TRACK_NOT_FOUND = 2;
  static REWARD_NOT_FOUND = 3;
  static TRACK_NOT_ACTIVE = 4;
  static ALREADY_CLAIMED = 5;
  static REWARD_LOCKED = 6;
  static FAILED = 7;
  static INVENTORY_FULL = 8;
  _trackId = null;
  _rewardId = null;
  _resultCode = 0;
  flush() {
    this._trackId = null;
    this._rewardId = null;
    this._resultCode = 0;
    return true;
  }
  parse(wrapper) {
    this._trackId = wrapper.readString();
    this._rewardId = wrapper.readString();
    this._resultCode = wrapper.readInteger();
    return true;
  }
  get trackId() {
    return this._trackId;
  }
  get rewardId() {
    return this._rewardId;
  }
  get resultCode() {
    return this._resultCode;
  }
};
