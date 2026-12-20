var FriendRequestWidget = class extends RoomWidgetBase {
  static {
    __name(this, "FriendRequestWidget");
  }
  _component;
  _requests;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager, component) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._component = component;
    this._requests = new HabboMap();
  }
  dispose() {
    if (!this.disposed) {
      this._component?.removeUpdateReceiver(this);
      this._component = null;
      if (this._requests != null) {
        for (let request of this._requests.getValues()) request?.dispose();
        this._requests.dispose();
        this._requests = null;
      }
      super.dispose();
    }
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetFriendRequestUpdateEvent.SHOW_FRIEND_REQUEST, this.eventHandler);
      eventDispatcher.addEventListener?.(RoomWidgetFriendRequestUpdateEvent.HIDE_FRIEND_REQUEST, this.eventHandler);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetFriendRequestUpdateEvent.SHOW_FRIEND_REQUEST, this.eventHandler);
      eventDispatcher.removeEventListener?.(RoomWidgetFriendRequestUpdateEvent.HIDE_FRIEND_REQUEST, this.eventHandler);
    }
  }
  eventHandler = __name((event) => {
    if (event != null) {
      switch (event.type) {
        case RoomWidgetFriendRequestUpdateEvent.SHOW_FRIEND_REQUEST:
          this.addRequest(
            event.requestId,
            new FriendRequestDialog(this, event.requestId, event.userId, event.userName ?? ""),
          );
          break;
        case RoomWidgetFriendRequestUpdateEvent.HIDE_FRIEND_REQUEST:
          this.removeRequest(event.requestId);
          break;
      }
      this.checkUpdateNeed();
    }
  }, "eventHandler");
  checkUpdateNeed() {
    if (this._component != null) {
      if (this._requests != null && this._requests.length > 0) {
        this._component.registerUpdateReceiver(this, 10);
      } else {
        this._component.removeUpdateReceiver(this);
      }
    }
  }
  update(time) {
    if (!(this._requests == null || this.messageListener == null))
      for (let request of this._requests.getValues()) {
        if (request == null) continue;
        let location = this.messageListener.processWidgetMessage(
          new RoomWidgetGetObjectLocationMessage(
            RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_OBJECT_LOCATION,
            request.userId,
            RoomObjectTypeEnum.OBJECT_TYPE_USER,
          ),
        );
        if (location != null) {
          request.targetRect = location.rectangle;
        }
      }
  }
  acceptRequest(requestId) {
    if (this.messageListener != null) {
      this.messageListener.processWidgetMessage(
        new RoomWidgetFriendRequestMessage(RoomWidgetFriendRequestMessage.ACCEPT, requestId),
      );
      this.removeRequest(requestId);
    }
  }
  declineRequest(requestId) {
    if (this.messageListener != null) {
      this.messageListener.processWidgetMessage(
        new RoomWidgetFriendRequestMessage(RoomWidgetFriendRequestMessage.DECLINE, requestId),
      );
      this.removeRequest(requestId);
    }
  }
  ignoreRequest(requestId) {
    this.removeRequest(requestId);
  }
  addRequest(requestId, friendRequestDialog) {
    if (!(this._requests == null || friendRequestDialog == null)) {
      this._requests.add(requestId, friendRequestDialog);
    }
  }
  removeRequest(requestId) {
    if (this._requests == null) return;
    let value = this._requests.getValue(requestId) ?? null;
    if (value != null) {
      this._requests.remove(requestId);
      value.dispose();
      this.checkUpdateNeed();
    }
  }
  showProfile(userId, source) {
    this.messageListener?.processWidgetMessage(
      new RoomWidgetOpenProfileMessage(RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE, userId, source),
    );
  }
};
