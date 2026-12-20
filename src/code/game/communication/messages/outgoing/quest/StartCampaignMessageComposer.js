var StartCampaignMessageComposer = class {
  static {
    __name(this, "StartCampaignMessageComposer");
  }
  _data = [];
  constructor(campaignName) {
    this._data.push(campaignName);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
