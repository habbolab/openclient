var GuideSessionOnDutyUpdateMessageComposer = class {
  static {
    __name(this, "GuideSessionOnDutyUpdateMessageComposer");
  }
  _data = [];
  _disposed = false;
  constructor(onDuty, handleTourRequests, handleHelpRequests, handleChatReviews) {
    this._data = [onDuty, handleTourRequests, handleHelpRequests, handleChatReviews];
  }
  get disposed() {
    return this._disposed;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
    this._disposed = true;
  }
};
