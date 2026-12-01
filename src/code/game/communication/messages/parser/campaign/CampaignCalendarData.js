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
  parse(e) {
    this._campaignName = e.readString();
    this._campaignImage = e.readString();
    this._currentDay = e.readInteger();
    this._campaignDays = e.readInteger();
    this._openedDays = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._openedDays.push(e.readInteger());
    this._missedDays = [];
    t = e.readInteger();
    for (let r = 0; r < t; r++) this._missedDays.push(e.readInteger());
    return true;
  }
  clone() {
    let e = new CampaignCalendarData();
    e.campaignDays = this._campaignDays;
    e.campaignImage = this._campaignImage;
    e.campaignName = this._campaignName;
    e.currentDay = this._currentDay;
    e.missedDays = this._missedDays;
    e.openedDays = this._openedDays;
    return e;
  }
  get campaignName() {
    return this._campaignName;
  }
  set campaignName(e) {
    this._campaignName = e;
  }
  get campaignImage() {
    return this._campaignImage;
  }
  set campaignImage(e) {
    this._campaignImage = e;
  }
  get currentDay() {
    return this._currentDay;
  }
  set currentDay(e) {
    this._currentDay = e;
  }
  get campaignDays() {
    return this._campaignDays;
  }
  set campaignDays(e) {
    this._campaignDays = e;
  }
  get openedDays() {
    return this._openedDays;
  }
  set openedDays(e) {
    this._openedDays = e;
  }
  get missedDays() {
    return this._missedDays;
  }
  set missedDays(e) {
    this._missedDays = e;
  }
};
