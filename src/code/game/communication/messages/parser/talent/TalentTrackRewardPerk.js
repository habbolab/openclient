var TalentTrackRewardPerk = class {
  static {
    __name(this, "TalentTrackRewardPerk");
  }
  _perkId;
  constructor(wrapper) {
    this._perkId = wrapper.readString();
  }
  get perkId() {
    return this._perkId;
  }
};
