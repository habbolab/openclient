var CampaignCalendarDataMessageParser = class {
  static {
    __name(this, "CampaignCalendarDataMessageParser");
  }
  _data = null;
  parse(wrapper) {
    this._data = new CampaignCalendarData();
    this._data.parse(wrapper);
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
