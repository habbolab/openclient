var FurnitureRentableSpaceWidgetHandler = class {
  static {
    __name(this, "FurnitureRentableSpaceWidgetHandler");
  }
  _container = null;
  _widget = null;
  _rentableSpaceStatusEvent = null;
  _rentableSpaceRentOkEvent = null;
  _rentableSpaceRentFailedEvent = null;
  get type() {
    return RoomWidgetEnum.RENTABLESPACE;
  }
  set widget(widget) {
    this._widget = widget;
  }
  set container(container) {
    this.removeMessageEvents();
    this._container = container;
    if (this._container?.connection != null) {
      this._rentableSpaceStatusEvent = new RentableSpaceStatusMessageEvent(this.onRentableSpaceStatusMessage);
      this._container.connection.addMessageEvent(this._rentableSpaceStatusEvent);
      this._rentableSpaceRentOkEvent = new RentableSpaceRentOkMessageEvent(this.onRentableSpaceRentOkMessage);
      this._container.connection.addMessageEvent(this._rentableSpaceRentOkEvent);
      this._rentableSpaceRentFailedEvent = new RentableSpaceRentFailedMessageEvent(
        this.onRentableSpaceRentFailedMessage,
      );
      this._container.connection.addMessageEvent(this._rentableSpaceRentFailedEvent);
    }
  }
  get container() {
    return this._container;
  }
  get disposed() {
    return this._container == null;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET];
  }
  processEvent(event) {
    let t = event;
    if (t == null || this._container?.roomEngine == null) return;
    let roomObject = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
    switch (event.type) {
      case RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET:
        if (roomObject != null) {
          this._widget?.show(roomObject);
        }
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET:
        this._widget?.hide(roomObject);
        break;
    }
  }
  update() {}
  dispose() {
    if (!this.disposed) {
      this.removeMessageEvents();
      this._container = null;
    }
  }
  getRentableSpaceStatus(e) {
    this._container?.connection?.send(new RentableSpaceStatusMessageComposer(e));
  }
  cancelRent(e) {
    this._container?.connection?.send(new RentableSpaceCancelRentMessageComposer(e));
  }
  rentSpace(e) {
    this._container?.connection?.send(new RentableSpaceRentMessageComposer(e));
  }
  getUsersClubLevel() {
    return this._container?.sessionDataManager?.clubLevel ?? 0;
  }
  getUsersCreditAmount() {
    return this._container?.catalog?.getPurse().credits ?? 0;
  }
  onRentableSpaceRentOkMessage = __name((e) => {
    this._widget?.updateWidgetState();
  }, "onRentableSpaceRentOkMessage");
  onRentableSpaceRentFailedMessage = __name((e) => {
    let parser = e.getParser();
    this._widget?.showErrorView(parser.reason);
  }, "onRentableSpaceRentFailedMessage");
  onRentableSpaceStatusMessage = __name((e) => {
    let parser = e.getParser();
    this._widget?.populateRentInfo(
      parser.rented,
      parser.canRent,
      parser.canRentErrorCode,
      parser.renterId,
      parser.renterName,
      parser.timeRemaining,
      parser.price,
    );
  }, "onRentableSpaceStatusMessage");
  removeMessageEvents() {
    if (this._container?.connection == null) {
      this._rentableSpaceStatusEvent = null;
      this._rentableSpaceRentOkEvent = null;
      this._rentableSpaceRentFailedEvent = null;
      return;
    }
    if (this._rentableSpaceStatusEvent != null) {
      this._container.connection.removeMessageEvent(this._rentableSpaceStatusEvent);
      this._rentableSpaceStatusEvent = null;
    }
    if (this._rentableSpaceRentOkEvent != null) {
      this._container.connection.removeMessageEvent(this._rentableSpaceRentOkEvent);
      this._rentableSpaceRentOkEvent = null;
    }
    if (this._rentableSpaceRentFailedEvent != null) {
      this._container.connection.removeMessageEvent(this._rentableSpaceRentFailedEvent);
      this._rentableSpaceRentFailedEvent = null;
    }
  }
};
