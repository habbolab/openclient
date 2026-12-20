var UnseenRewardTrackRewardsCountUpdateEvent = class UnseenRewardTrackRewardsCountUpdateEvent extends FlashEvent {
  static {
    __name(this, "UnseenRewardTrackRewardsCountUpdateEvent");
  }
  static TYPE = "qe_urtrcue";
  _count;
  _trackCounts;
  constructor(e, trackCounts, r = false, a = false) {
    super(UnseenRewardTrackRewardsCountUpdateEvent.TYPE, r, a);
    this._count = e | 0;
    this._trackCounts = trackCounts;
  }
  get count() {
    return this._count;
  }
  get trackCounts() {
    return this._trackCounts;
  }
};
