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
  parse(e) {
    this._name = e.readString();
    this._levels = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new TalentTrackLevel();
      a.parse(e);
      if (a.state === TalentTrack.STATE_ONGOING) {
        this._currentLevelIndex = r;
      }
      this._levels.push(a);
    }
  }
  findTaskByAchievementId(e) {
    let t = null;
    for (let r of this._levels)
      if (r.state !== TalentTrack.STATE_LOCKED) {
        let a = r.findTaskByAchievementId(e);
        if (a) {
          t = a;
        }
      }
    return t;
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
      let e = this._levels[this._currentLevelIndex].levelProgress;
      return MathUtil.clamp(this._currentLevelIndex * this.progressPerLevel + e * this.progressPerLevel);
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
