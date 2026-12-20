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
  parse(wrapper) {
    this._trackId = wrapper.readString();
    this._taskId = wrapper.readString();
    this._progressCount = wrapper.readInteger();
    this._points = wrapper.readInteger();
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
