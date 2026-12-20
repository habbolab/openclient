var CampaignCalendarData = class CampaignCalendarData {
  static {
    __name(this, "CampaignCalendarData");
  }
  _campaignName = "";
  _campaignImage = "";
  _currentDay = 0;
  _campaignDays = 0;
  _openedDays = [];
  _missedDays = [];
  parse(wrapper) {
    this._campaignName = wrapper.readString();
    this._campaignImage = wrapper.readString();
    this._currentDay = wrapper.readInteger();
    this._campaignDays = wrapper.readInteger();
    this._openedDays = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._openedDays.push(wrapper.readInteger());
    this._missedDays = [];
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._missedDays.push(wrapper.readInteger());
    return true;
  }
  clone() {
    let campaignCalendarData = new CampaignCalendarData();
    campaignCalendarData.campaignDays = this._campaignDays;
    campaignCalendarData.campaignImage = this._campaignImage;
    campaignCalendarData.campaignName = this._campaignName;
    campaignCalendarData.currentDay = this._currentDay;
    campaignCalendarData.missedDays = this._missedDays;
    campaignCalendarData.openedDays = this._openedDays;
    return campaignCalendarData;
  }
  get campaignName() {
    return this._campaignName;
  }
  set campaignName(campaignName) {
    this._campaignName = campaignName;
  }
  get campaignImage() {
    return this._campaignImage;
  }
  set campaignImage(campaignImage) {
    this._campaignImage = campaignImage;
  }
  get currentDay() {
    return this._currentDay;
  }
  set currentDay(currentDay) {
    this._currentDay = currentDay;
  }
  get campaignDays() {
    return this._campaignDays;
  }
  set campaignDays(campaignDays) {
    this._campaignDays = campaignDays;
  }
  get openedDays() {
    return this._openedDays;
  }
  set openedDays(openedDays) {
    this._openedDays = openedDays;
  }
  get missedDays() {
    return this._missedDays;
  }
  set missedDays(missedDays) {
    this._missedDays = missedDays;
  }
};
