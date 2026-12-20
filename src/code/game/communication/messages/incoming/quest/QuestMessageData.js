var QuestMessageData = class QuestMessageData {
  static {
    __name(this, "QuestMessageData");
  }
  _campaignCode;
  _completedQuestsInCampaign;
  _questCountInCampaign;
  _activityPointType;
  _id;
  _accepted;
  _type;
  _imageVersion;
  _rewardCurrencyAmount;
  _localizationCode;
  _completedSteps;
  _totalSteps;
  _waitPeriodSeconds = 0;
  _sortOrder;
  _catalogPageName;
  _chainCode;
  _easy;
  _isSeasonal;
  _secondsLeft;
  _receiveTime = new Date();
  constructor(wrapper) {
    this._campaignCode = wrapper.readString();
    this._completedQuestsInCampaign = wrapper.readInteger();
    this._questCountInCampaign = wrapper.readInteger();
    this._activityPointType = wrapper.readInteger();
    this._id = wrapper.readInteger();
    this._accepted = wrapper.readBoolean();
    this._type = wrapper.readString();
    this._imageVersion = wrapper.readString();
    this._rewardCurrencyAmount = wrapper.readInteger();
    this._localizationCode = wrapper.readString();
    this._completedSteps = wrapper.readInteger();
    this._totalSteps = wrapper.readInteger();
    this._sortOrder = wrapper.readInteger();
    this._catalogPageName = wrapper.readString();
    this._chainCode = wrapper.readString();
    this._easy = wrapper.readBoolean();
    this._isSeasonal = wrapper.readBoolean();
    this._secondsLeft = this._isSeasonal ? wrapper.readInteger() : 0;
  }
  static getCampaignLocalizationKeyForCode(code) {
    return `quests.${code}`;
  }
  get campaignCode() {
    return this._campaignCode;
  }
  get localizationCode() {
    return this._localizationCode;
  }
  get completedQuestsInCampaign() {
    return this._completedQuestsInCampaign;
  }
  get questCountInCampaign() {
    return this._questCountInCampaign;
  }
  get activityPointType() {
    return this._activityPointType;
  }
  get accepted() {
    return this._accepted;
  }
  set accepted(accepted) {
    this._accepted = accepted;
  }
  get id() {
    return this._id;
  }
  set id(id) {
    this._id = id;
  }
  get type() {
    return this._type;
  }
  get imageVersion() {
    return this._imageVersion;
  }
  get rewardCurrencyAmount() {
    return this._rewardCurrencyAmount;
  }
  get completedSteps() {
    return this._completedSteps;
  }
  get totalSteps() {
    return this._totalSteps;
  }
  get isCompleted() {
    return this._completedSteps === this._totalSteps;
  }
  get isSeasonal() {
    return this._isSeasonal;
  }
  get receiveTime() {
    return this._receiveTime;
  }
  get sortOrder() {
    return this._sortOrder;
  }
  get catalogPageName() {
    return this._catalogPageName;
  }
  get chainCode() {
    return this._chainCode;
  }
  get easy() {
    return this._easy;
  }
  get waitPeriodSeconds() {
    if (this._waitPeriodSeconds < 1) return 0;
    let elapsedMs = Date.now() - this._receiveTime.getTime();
    return Math.max(0, this._waitPeriodSeconds - Math.floor(elapsedMs / 1e3));
  }
  set waitPeriodSeconds(waitPeriodSeconds) {
    this._waitPeriodSeconds = waitPeriodSeconds;
  }
  get secondsLeft() {
    if (this._secondsLeft <= 0) return 0;
    let now = Date.now();
    let elapsedSeconds = Math.floor((now - this._receiveTime.getTime()) / 1e3);
    return this._secondsLeft - elapsedSeconds;
  }
  getCampaignLocalizationKey() {
    return QuestMessageData.getCampaignLocalizationKeyForCode(this.campaignCode);
  }
  getQuestLocalizationKey() {
    return `${this.getCampaignLocalizationKey()}.${this._localizationCode}`;
  }
  get completedCampaign() {
    return this._id < 1;
  }
  get lastQuestInCampaign() {
    return this._completedQuestsInCampaign >= this._questCountInCampaign;
  }
  get campaignChainCode() {
    return this._isSeasonal ? `${this._campaignCode}.${this._chainCode}` : this._campaignCode;
  }
};
