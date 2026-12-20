var OpenCampaignCalendarDoorComposer = class {
  static {
    __name(this, "OpenCampaignCalendarDoorComposer");
  }
  _array = [];
  constructor(campaignName, openDay) {
    this._array.push(campaignName);
    this._array.push(openDay);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
