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
        for (let e of this._requests.getValues()) e?.dispose();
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
  eventHandler = __name((e) => {
    if (e != null) {
      switch (e.type) {
        case RoomWidgetFriendRequestUpdateEvent.SHOW_FRIEND_REQUEST:
          this.addRequest(e.requestId, new FriendRequestDialog(this, e.requestId, e.userId, e.userName ?? ""));
          break;
        case RoomWidgetFriendRequestUpdateEvent.HIDE_FRIEND_REQUEST:
          this.removeRequest(e.requestId);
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
  update(e) {
    if (!(this._requests == null || this.messageListener == null))
      for (let t of this._requests.getValues()) {
        if (t == null) continue;
        let r = this.messageListener.processWidgetMessage(
          new RoomWidgetGetObjectLocationMessage(
            RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_OBJECT_LOCATION,
            t.userId,
            RoomObjectTypeEnum.OBJECT_TYPE_USER,
          ),
        );
        if (r != null) {
          t.targetRect = r.rectangle;
        }
      }
  }
  acceptRequest(e) {
    if (this.messageListener != null) {
      this.messageListener.processWidgetMessage(
        new RoomWidgetFriendRequestMessage(RoomWidgetFriendRequestMessage.ACCEPT, e),
      );
      this.removeRequest(e);
    }
  }
  declineRequest(e) {
    if (this.messageListener != null) {
      this.messageListener.processWidgetMessage(
        new RoomWidgetFriendRequestMessage(RoomWidgetFriendRequestMessage.DECLINE, e),
      );
      this.removeRequest(e);
    }
  }
  ignoreRequest(e) {
    this.removeRequest(e);
  }
  addRequest(e, friendRequestDialog) {
    if (!(this._requests == null || friendRequestDialog == null)) {
      this._requests.add(e, friendRequestDialog);
    }
  }
  removeRequest(e) {
    if (this._requests == null) return;
    let value = this._requests.getValue(e) ?? null;
    if (value != null) {
      this._requests.remove(e);
      value.dispose();
      this.checkUpdateNeed();
    }
  }
  showProfile(e, t) {
    this.messageListener?.processWidgetMessage(
      new RoomWidgetOpenProfileMessage(RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE, e, t),
    );
  }
};
