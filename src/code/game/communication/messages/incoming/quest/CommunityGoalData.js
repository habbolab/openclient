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
  constructor(wrapper) {
    this._hasGoalExpired = wrapper.readBoolean();
    this._personalContributionScore = wrapper.readInteger();
    this._personalContributionRank = wrapper.readInteger();
    this._communityTotalScore = wrapper.readInteger();
    this._communityHighestAchievedLevel = wrapper.readInteger();
    this._scoreRemainingUntilNextLevel = wrapper.readInteger();
    this._percentCompletionTowardsNextLevel = wrapper.readInteger();
    this._goalCode = wrapper.readString();
    this._timeRemainingInSeconds = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._rewardUserLimits?.push(wrapper.readInteger());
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
