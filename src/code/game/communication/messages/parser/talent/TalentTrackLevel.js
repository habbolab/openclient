var TalentTrackLevel = class {
  static {
    __name(this, "TalentTrackLevel");
  }
  _level = 0;
  _state = 0;
  _tasks = [];
  _rewardPerks = [];
  _rewardProducts = [];
  parse(wrapper) {
    this._level = wrapper.readInteger();
    this._state = wrapper.readInteger();
    this._tasks = [];
    this._rewardPerks = [];
    this._rewardProducts = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._tasks.push(new TalentTrackTask(wrapper));
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._rewardPerks.push(new TalentTrackRewardPerk(wrapper));
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._rewardProducts.push(new TalentTrackRewardProduct(wrapper));
  }
  get level() {
    return this._level;
  }
  set level(level) {
    this._level = level;
  }
  get state() {
    return this._state;
  }
  set state(state) {
    this._state = state;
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
    let progressPerTask = 1 / this._tasks.length;
    let progress = 0;
    for (let task of this._tasks)
      if (task.state === TalentTrack.STATE_ACHIEVED) {
        progress += progressPerTask;
      }
    return MathUtil.clamp(progress);
  }
  findTaskByAchievementId(achievementId) {
    for (let task of this._tasks) if (task.achievementId === achievementId) return task;
    return null;
  }
};
