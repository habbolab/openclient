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
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetFriendRequestMessage.ACCEPT, RoomWidgetFriendRequestMessage.DECLINE];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null || this._container == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetFriendRequestMessage.ACCEPT: {
        let acceptMessage = roomWidgetMessage instanceof RoomWidgetFriendRequestMessage ? roomWidgetMessage : null;
        if (acceptMessage == null || this._container.friendList == null) return null;
        this._container.friendList.acceptFriendRequest(acceptMessage.requestId);
        break;
      }
      case RoomWidgetFriendRequestMessage.DECLINE: {
        let declineMessage = roomWidgetMessage instanceof RoomWidgetFriendRequestMessage ? roomWidgetMessage : null;
        if (declineMessage == null || this._container.friendList == null) return null;
        this._container.friendList.declineFriendRequest(declineMessage.requestId);
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomSessionFriendRequestEvent.FRIEND_REQUEST, FriendRequestEvent.ACCEPTED, FriendRequestEvent.DECLINED];
  }
  processEvent(event) {
    if (this._container?.events == null) return;
    let updateEvent = null;
    switch (event.type) {
      case RoomSessionFriendRequestEvent.FRIEND_REQUEST: {
        let requestEvent = event;
        if (requestEvent == null) return;
        updateEvent = new RoomWidgetFriendRequestUpdateEvent(
          RoomWidgetFriendRequestUpdateEvent.SHOW_FRIEND_REQUEST,
          requestEvent.requestId,
          requestEvent.userId,
          requestEvent.userName,
        );
        break;
      }
      case FriendRequestEvent.ACCEPTED:
      case FriendRequestEvent.DECLINED: {
        let resolvedEvent = event;
        if (resolvedEvent == null) return;
        updateEvent = new RoomWidgetFriendRequestUpdateEvent(
          RoomWidgetFriendRequestUpdateEvent.HIDE_FRIEND_REQUEST,
          resolvedEvent.requestId,
        );
        break;
      }
    }
    if (updateEvent != null) {
      this._container.events.dispatchEvent?.(updateEvent);
    }
  }
  update() {}
};
