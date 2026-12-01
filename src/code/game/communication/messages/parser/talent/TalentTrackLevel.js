var TalentTrackLevel = class {
  static {
    __name(this, "TalentTrackLevel");
  }
  _level = 0;
  _state = 0;
  _tasks = [];
  _rewardPerks = [];
  _rewardProducts = [];
  parse(e) {
    this._level = e.readInteger();
    this._state = e.readInteger();
    this._tasks = [];
    this._rewardPerks = [];
    this._rewardProducts = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._tasks.push(new TalentTrackTask(e));
    t = e.readInteger();
    for (let r = 0; r < t; r++) this._rewardPerks.push(new TalentTrackRewardPerk(e));
    t = e.readInteger();
    for (let r = 0; r < t; r++) this._rewardProducts.push(new TalentTrackRewardProduct(e));
  }
  get level() {
    return this._level;
  }
  set level(e) {
    this._level = e;
  }
  get state() {
    return this._state;
  }
  set state(e) {
    this._state = e;
  }
  get tasks() {
    return this._tasks;
  }
  get rewardPerks() {
    return this._rewardPerks;
  }
  get rewardProducts() {
    return this._rewardProducts;
  }
  get rewardCount() {
    return this._rewardPerks.length + this._rewardProducts.length;
  }
  get levelProgress() {
    let e = 1 / this._tasks.length;
    let t = 0;
    for (let r of this._tasks)
      if (r.state === TalentTrack.STATE_ACHIEVED) {
        t += e;
      }
    return MathUtil.clamp(t);
  }
  findTaskByAchievementId(e) {
    for (let t of this._tasks) if (t.achievementId === e) return t;
    return null;
  }
};
