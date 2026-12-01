var RewardTrackProgressMessageParser = class {
  static {
    __name(this, "RewardTrackProgressMessageParser");
  }
  _trackId = null;
  _taskId = null;
  _progressCount = 0;
  _points = 0;
  flush() {
    this._trackId = null;
    this._taskId = null;
    this._progressCount = 0;
    this._points = 0;
    return true;
  }
  parse(e) {
    this._trackId = e.readString();
    this._taskId = e.readString();
    this._progressCount = e.readInteger();
    this._points = e.readInteger();
    return true;
  }
  get trackId() {
    return this._trackId;
  }
  get taskId() {
    return this._taskId;
  }
  get progressCount() {
    return this._progressCount;
  }
  get points() {
    return this._points;
  }
};
