var FriendRequestWidget = class extends RoomWidgetBase {
  static {
    __name(this, "FriendRequestWidget");
  }
  _component;
  _requests;
  constructor(e, t, r, a, s) {
    super(e, t, r, a);
    this._component = s;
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
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetFriendRequestUpdateEvent.SHOW_FRIEND_REQUEST, this.eventHandler);
      e.addEventListener?.(RoomWidgetFriendRequestUpdateEvent.HIDE_FRIEND_REQUEST, this.eventHandler);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetFriendRequestUpdateEvent.SHOW_FRIEND_REQUEST, this.eventHandler);
      e.removeEventListener?.(RoomWidgetFriendRequestUpdateEvent.HIDE_FRIEND_REQUEST, this.eventHandler);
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
  addRequest(e, t) {
    if (!(this._requests == null || t == null)) {
      this._requests.add(e, t);
    }
  }
  removeRequest(e) {
    if (this._requests == null) return;
    let t = this._requests.getValue(e) ?? null;
    if (t != null) {
      this._requests.remove(e);
      t.dispose();
      this.checkUpdateNeed();
    }
  }
  showProfile(e, t) {
    this.messageListener?.processWidgetMessage(
      new RoomWidgetOpenProfileMessage(RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE, e, t),
    );
  }
};
