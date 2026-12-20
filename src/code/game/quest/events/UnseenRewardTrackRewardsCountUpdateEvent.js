var UnseenRewardTrackRewardsCountUpdateEvent = class UnseenRewardTrackRewardsCountUpdateEvent extends FlashEvent {
  static {
    __name(this, "UnseenRewardTrackRewardsCountUpdateEvent");
  }
  static TYPE = "qe_urtrcue";
  _count;
  _trackCounts;
  constructor(count, trackCounts, bubbles = false, cancelable = false) {
    super(UnseenRewardTrackRewardsCountUpdateEvent.TYPE, bubbles, cancelable);
    this._count = count | 0;
    this._trackCounts = trackCounts;
  }
  get count() {
    return this._count;
  }
  get trackCounts() {
    return this._trackCounts;
  }
};
