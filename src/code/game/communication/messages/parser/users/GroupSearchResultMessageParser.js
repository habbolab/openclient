var GroupSearchResultMessageParser = class {
  static {
    __name(this, "GroupSearchResultMessageParser");
  }
  requestId = 0;
  resultCode = 0;
  listType = 0;
  pageIndex = 0;
  pageSize = 0;
  normalizedQuery = null;
  totalResultCount = 0;
  entries = null;
  flush() {
    this.entries = null;
    this.normalizedQuery = null;
    return true;
  }
  parse(wrapper) {
    this.requestId = wrapper.readInteger();
    this.resultCode = wrapper.readInteger();
    this.listType = wrapper.readInteger();
    this.pageIndex = wrapper.readInteger();
    this.pageSize = wrapper.readInteger();
    this.normalizedQuery = wrapper.readString();
    this.totalResultCount = wrapper.readInteger();
    let count = wrapper.readInteger();
    this.entries = [];
    for (let i = 0; i < count; i++) this.entries.push(new HabboGroupBrowserEntryData(wrapper, this.listType));
    return true;
  }
};
