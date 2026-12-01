var FriendRequestWidgetHandler = class {
  static {
    __name(this, "FriendRequestWidgetHandler");
  }
  _disposed = false;
  _container = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.POLL;
  }
  set container(e) {
    this._container = e;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetFriendRequestMessage.ACCEPT, RoomWidgetFriendRequestMessage.DECLINE];
  }
  processWidgetMessage(e) {
    if (e == null || this._container == null) return null;
    switch (e.type) {
      case RoomWidgetFriendRequestMessage.ACCEPT: {
        let t = e instanceof RoomWidgetFriendRequestMessage ? e : null;
        if (t == null || this._container.friendList == null) return null;
        this._container.friendList.acceptFriendRequest(t.requestId);
        break;
      }
      case RoomWidgetFriendRequestMessage.DECLINE: {
        let t = e instanceof RoomWidgetFriendRequestMessage ? e : null;
        if (t == null || this._container.friendList == null) return null;
        this._container.friendList.declineFriendRequest(t.requestId);
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomSessionFriendRequestEvent.FRIEND_REQUEST, FriendRequestEvent.ACCEPTED, FriendRequestEvent.DECLINED];
  }
  processEvent(e) {
    if (this._container?.events == null) return;
    let t = null;
    switch (e.type) {
      case RoomSessionFriendRequestEvent.FRIEND_REQUEST: {
        let r = e;
        if (r == null) return;
        t = new RoomWidgetFriendRequestUpdateEvent(
          RoomWidgetFriendRequestUpdateEvent.SHOW_FRIEND_REQUEST,
          r.requestId,
          r.userId,
          r.userName,
        );
        break;
      }
      case FriendRequestEvent.ACCEPTED:
      case FriendRequestEvent.DECLINED: {
        let r = e;
        if (r == null) return;
        t = new RoomWidgetFriendRequestUpdateEvent(RoomWidgetFriendRequestUpdateEvent.HIDE_FRIEND_REQUEST, r.requestId);
        break;
      }
    }
    if (t != null) {
      this._container.events.dispatchEvent?.(t);
    }
  }
  update() {}
};
