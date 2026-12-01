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
  constructor(e) {
    this._campaignCode = e.readString();
    this._completedQuestsInCampaign = e.readInteger();
    this._questCountInCampaign = e.readInteger();
    this._activityPointType = e.readInteger();
    this._id = e.readInteger();
    this._accepted = e.readBoolean();
    this._type = e.readString();
    this._imageVersion = e.readString();
    this._rewardCurrencyAmount = e.readInteger();
    this._localizationCode = e.readString();
    this._completedSteps = e.readInteger();
    this._totalSteps = e.readInteger();
    this._sortOrder = e.readInteger();
    this._catalogPageName = e.readString();
    this._chainCode = e.readString();
    this._easy = e.readBoolean();
    this._isSeasonal = e.readBoolean();
    this._secondsLeft = this._isSeasonal ? e.readInteger() : 0;
  }
  static getCampaignLocalizationKeyForCode(e) {
    return `quests.${e}`;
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
  set accepted(e) {
    this._accepted = e;
  }
  get id() {
    return this._id;
  }
  set id(e) {
    this._id = e;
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
    let t = Date.now() - this._receiveTime.getTime();
    return Math.max(0, this._waitPeriodSeconds - Math.floor(t / 1e3));
  }
  set waitPeriodSeconds(e) {
    this._waitPeriodSeconds = e;
  }
  get secondsLeft() {
    if (this._secondsLeft <= 0) return 0;
    let e = Date.now();
    let t = Math.floor((e - this._receiveTime.getTime()) / 1e3);
    return this._secondsLeft - t;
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
