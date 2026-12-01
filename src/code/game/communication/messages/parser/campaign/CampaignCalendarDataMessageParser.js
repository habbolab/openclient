var CampaignCalendarDataMessageParser = class {
  static {
    __name(this, "CampaignCalendarDataMessageParser");
  }
  _data = null;
  parse(e) {
    this._data = new CampaignCalendarData();
    this._data.parse(e);
    return true;
  }
  flush() {
    this._data = null;
    return true;
  }
  cloneData() {
    return this._data ? this._data.clone() : null;
  }
};
