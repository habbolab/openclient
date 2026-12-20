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
  parse(wrapper) {
    this._talentTrackName = wrapper.readString();
    this._level = wrapper.readInteger();
    this._rewardPerks = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._rewardPerks.push(new TalentTrackRewardPerk(wrapper));
    this._rewardProducts = [];
    let productCount = wrapper.readInteger();
    for (let i = 0; i < productCount; i++) this._rewardProducts.push(new TalentTrackRewardProduct(wrapper));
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
