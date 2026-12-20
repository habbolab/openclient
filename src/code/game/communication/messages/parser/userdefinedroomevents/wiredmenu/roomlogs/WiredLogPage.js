var WiredLogPage = class {
  static {
    __name(this, "WiredLogPage");
  }
  _amount;
  _currentPage;
  _elements;
  _logLevelFilter;
  _logSourceFilter;
  _query;
  _totalEntries;
  constructor(wrapper) {
    this._totalEntries = wrapper.readInteger();
    this._currentPage = wrapper.readInteger();
    this._amount = wrapper.readInteger();
    this._elements = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._elements.push(new WiredLogEntry(wrapper));
    let logLevelFilter = -1;
    let logSourceFilter = -1;
    let query = null;
    if (wrapper.readBoolean()) {
      logLevelFilter = wrapper.readByte();
    }
    if (wrapper.readBoolean()) {
      logSourceFilter = wrapper.readByte();
    }
    if (wrapper.readBoolean()) {
      query = wrapper.readString();
    }
    this._logLevelFilter = logLevelFilter;
    this._logSourceFilter = logSourceFilter;
    this._query = query;
  }
  get totalEntries() {
    return this._totalEntries;
  }
  get currentPage() {
    return this._currentPage;
  }
  get amount() {
    return this._amount;
  }
  get elements() {
    return this._elements;
  }
  get logLevelFilter() {
    return this._logLevelFilter;
  }
  get logSourceFilter() {
    return this._logSourceFilter;
  }
  get query() {
    return this._query;
  }
};
