var UnseenRewardTrackRewardsCountUpdateEvent = class UnseenRewardTrackRewardsCountUpdateEvent extends FlashEvent {
  static {
    __name(this, "UnseenRewardTrackRewardsCountUpdateEvent");
  }
  static TYPE = "qe_urtrcue";
  _count;
  _trackCounts;
  constructor(e, t, r = false, a = false) {
    super(UnseenRewardTrackRewardsCountUpdateEvent.TYPE, r, a);
    this._count = e | 0;
    this._trackCounts = t;
  }
  get count() {
    return this._count;
  }
  get trackCounts() {
    return this._trackCounts;
  }
};
