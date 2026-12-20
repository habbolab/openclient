var GroupSearchResultMessageParser = class {
  static {
    __name(this, "GroupSearchResultMessageParser");
  }
  requestId = 0;
  resultCode = 0;
  _r29479b22697430 = 0;
  pageIndex = 0;
  pageSize = 0;
  normalizedQuery = null;
  _r64bc5e13ca9876 = 0;
  entries = null;
  flush() {
    this.entries = null;
    this.normalizedQuery = null;
    return true;
  }
  parse(wrapper) {
    this.requestId = wrapper.readInteger();
    this.resultCode = wrapper.readInteger();
    this._r29479b22697430 = wrapper.readInteger();
    this.pageIndex = wrapper.readInteger();
    this.pageSize = wrapper.readInteger();
    this.normalizedQuery = wrapper.readString();
    this._r64bc5e13ca9876 = wrapper.readInteger();
    let count = wrapper.readInteger();
    this.entries = [];
    for (let i = 0; i < count; i++) this.entries.push(new HabboGroupBrowserEntryData(wrapper, this._r29479b22697430));
    return true;
  }
};
