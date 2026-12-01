var TalentTrackRewardPerk = class {
  static {
    __name(this, "TalentTrackRewardPerk");
  }
  _perkId;
  constructor(e) {
    this._perkId = e.readString();
  }
  get perkId() {
    return this._perkId;
  }
};
