var TalentLevelUpMessageParser = class {
  static {
    __name(this, "TalentLevelUpMessageParser");
  }
  _talentTrackName = null;
  _level = 0;
  _rewardPerks = null;
  _rewardProducts = null;
  flush() {
    this._talentTrackName = null;
    this._rewardPerks = null;
    this._rewardProducts = null;
    return true;
  }
  parse(e) {
    this._talentTrackName = e.readString();
    this._level = e.readInteger();
    this._rewardPerks = [];
    let t = e.readInteger();
    for (let a = 0; a < t; a++) this._rewardPerks.push(new TalentTrackRewardPerk(e));
    this._rewardProducts = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) this._rewardProducts.push(new TalentTrackRewardProduct(e));
    return true;
  }
  get talentTrackName() {
    return this._talentTrackName;
  }
  get level() {
    return this._level;
  }
  get rewardPerks() {
    return this._rewardPerks;
  }
  get rewardProducts() {
    return this._rewardProducts;
  }
};
