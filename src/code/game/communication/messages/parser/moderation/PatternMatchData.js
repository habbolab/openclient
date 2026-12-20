var PatternMatchData = class {
  static {
    __name(this, "PatternMatchData");
  }
  _pattern;
  _startIndex;
  _endIndex;
  _previewerDisposed = false;
  constructor(wrapper) {
    this._pattern = wrapper.readString();
    this._startIndex = wrapper.readInteger();
    this._endIndex = wrapper.readInteger();
  }
  dispose() {
    this._previewerDisposed = true;
    this._pattern = "";
    this._startIndex = -1;
    this._endIndex = -1;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get pattern() {
    return this._pattern;
  }
  get startIndex() {
    return this._startIndex;
  }
  get endIndex() {
    return this._endIndex;
  }
};
