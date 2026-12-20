var SpamWallPostItWidgetHandler = class {
  static {
    __name(this, "SpamWallPostItWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _requestSpamWallPostItEvent = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.SPAMWALL_POSTIT_WIDGET;
  }
  set container(container) {
    this.removeRequestSpamWallPostItEvent();
    this._container = container;
    if (this._container?.connection != null) {
      this._requestSpamWallPostItEvent = new RequestSpamWallPostItMessageEvent(this.onSpamWallPostItRequest);
      this._container.connection.addMessageEvent(this._requestSpamWallPostItEvent);
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.removeRequestSpamWallPostItEvent();
      this._container = null;
    }
  }
  getWidgetMessages() {
    return [
      RoomWidgetSpamWallPostItEditEvent.OPEN_EDITOR,
      RoomWidgetSpamWallPostItFinishEditingMessage.SEND_POSTIT_DATA,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetSpamWallPostItFinishEditingMessage.SEND_POSTIT_DATA: {
        if (!(roomWidgetMessage instanceof RoomWidgetSpamWallPostItFinishEditingMessage)) break;
        let t = roomWidgetMessage;
        this._container?.connection?.send(
          new AddSpamWallPostItMessageComposer(t.objectId, t.location, t.colorHex, t.text),
        );
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
  onSpamWallPostItRequest = __name((e) => {
    let parser = e.getParser();
    let itemId = parser.itemId;
    let location = parser.location;
    let o = "post_it";
    let d = null;
    if (this._container?.inventory != null) {
      d = this._container.inventory.getWallItemById(itemId);
    }
    if (d != null && this._container?.roomEngine != null) {
      let wallItemType = this._container.roomEngine.getWallItemType(d.type);
      if (wallItemType.match("post_it_") != null) {
        o = wallItemType;
      }
    }
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetSpamWallPostItEditEvent(RoomWidgetSpamWallPostItEditEvent.OPEN_EDITOR, itemId, location, o),
    );
  }, "onSpamWallPostItRequest");
  removeRequestSpamWallPostItEvent() {
    if (this._container?.connection != null && this._requestSpamWallPostItEvent != null) {
      this._container.connection.removeMessageEvent(this._requestSpamWallPostItEvent);
    }
    this._requestSpamWallPostItEvent = null;
  }
};
