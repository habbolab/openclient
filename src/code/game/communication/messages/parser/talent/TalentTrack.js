var TalentTrack = class TalentTrack {
  static {
    __name(this, "TalentTrack");
  }
  static STATE_ACHIEVED = 2;
  static STATE_LOCKED = 0;
  static STATE_ONGOING = 1;
  _name = "";
  _currentLevelIndex = 0;
  _levels = [];
  parse(wrapper) {
    this._name = wrapper.readString();
    this._levels = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let talentTrackLevel = new TalentTrackLevel();
      talentTrackLevel.parse(wrapper);
      if (talentTrackLevel.state === TalentTrack.STATE_ONGOING) {
        this._currentLevelIndex = i;
      }
      this._levels.push(talentTrackLevel);
    }
  }
  findTaskByAchievementId(achievementId) {
    let foundTask = null;
    for (let level of this._levels)
      if (level.state !== TalentTrack.STATE_LOCKED) {
        let taskByAchievementId = level.findTaskByAchievementId(achievementId);
        if (taskByAchievementId) {
          foundTask = taskByAchievementId;
        }
      }
    return foundTask;
  }
  get name() {
    return this._name;
  }
  get levels() {
    return this._levels;
  }
  get progressPerLevel() {
    return this._levels.length > 0 ? 1 / this._levels.length : 0;
  }
  get totalProgress() {
    if (this._levels.length > 0) {
      let levelProgress = this._levels[this._currentLevelIndex].levelProgress;
      return MathUtil.clamp(this._currentLevelIndex * this.progressPerLevel + levelProgress * this.progressPerLevel);
    }
    return 0;
  }
  get progressForCurrentLevel() {
    return this._levels.length > 0 ? this._currentLevelIndex * this.progressPerLevel : 0;
  }
  removeFirstLevel() {
    this._levels.shift();
    this._currentLevelIndex = Math.max(0, this._currentLevelIndex - 1);
  }
};
