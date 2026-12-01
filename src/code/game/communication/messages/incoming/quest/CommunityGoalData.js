var CommunityGoalData = class {
  static {
    __name(this, "CommunityGoalData");
  }
  _hasGoalExpired;
  _personalContributionScore;
  _personalContributionRank;
  _communityTotalScore;
  _communityHighestAchievedLevel;
  _scoreRemainingUntilNextLevel;
  _percentCompletionTowardsNextLevel;
  _goalCode;
  _timeRemainingInSeconds;
  _rewardUserLimits = [];
  constructor(e) {
    this._hasGoalExpired = e.readBoolean();
    this._personalContributionScore = e.readInteger();
    this._personalContributionRank = e.readInteger();
    this._communityTotalScore = e.readInteger();
    this._communityHighestAchievedLevel = e.readInteger();
    this._scoreRemainingUntilNextLevel = e.readInteger();
    this._percentCompletionTowardsNextLevel = e.readInteger();
    this._goalCode = e.readString();
    this._timeRemainingInSeconds = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._rewardUserLimits?.push(e.readInteger());
  }
  dispose() {
    this._rewardUserLimits = null;
  }
  get disposed() {
    return this._rewardUserLimits == null;
  }
  get hasGoalExpired() {
    return this._hasGoalExpired;
  }
  get personalContributionScore() {
    return this._personalContributionScore;
  }
  get personalContributionRank() {
    return this._personalContributionRank;
  }
  get communityTotalScore() {
    return this._communityTotalScore;
  }
  get communityHighestAchievedLevel() {
    return this._communityHighestAchievedLevel;
  }
  get scoreRemainingUntilNextLevel() {
    return this._scoreRemainingUntilNextLevel;
  }
  get percentCompletionTowardsNextLevel() {
    return this._percentCompletionTowardsNextLevel;
  }
  get timeRemainingInSeconds() {
    return this._timeRemainingInSeconds;
  }
  get rewardUserLimits() {
    return this._rewardUserLimits;
  }
  get goalCode() {
    return this._goalCode;
  }
};
