var FriendListFriendRequest = class FriendListFriendRequest {
  static {
    __name(this, "FriendRequest");
  }
  static STATE_OPEN = 1;
  static STATE_ACCEPTED = 2;
  static STATE_DECLINED = 3;
  static STATE_FAILED = 4;
  _requestId;
  _requesterName;
  _requesterUserId;
  _state = FriendListFriendRequest.STATE_OPEN;
  _disposed = false;
  _view = null;
  constructor(data) {
    this._requestId = data.requestId;
    this._requesterName = data.requesterName;
    this._requesterUserId = data.requesterUserId;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._view?.destroy();
      this._view = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get requestId() {
    return this._requestId;
  }
  get requesterName() {
    return this._requesterName;
  }
  get requesterUserId() {
    return this._requesterUserId;
  }
  get view() {
    return this._view;
  }
  get state() {
    return this._state;
  }
  set view(view) {
    this._view = view;
  }
  set state(state) {
    this._state = state;
  }
};
