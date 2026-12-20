var HighScoreFurniWidgetHandler = class {
  static {
    __name(this, "HighScoreFurniWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  _widget = null;
  _lastOpenRequestEvent = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.HIGH_SCORE_DISPLAY;
  }
  get container() {
    return this._container;
  }
  set widget(widget) {
    this._widget = widget;
  }
  set container(container) {
    this._container?.removeUpdateListener(this);
    this._container = container;
    this._container?.addUpdateListener(this);
  }
  dispose() {
    this._container?.removeUpdateListener(this);
    this._previewerDisposed = true;
    this._container = null;
    this._widget = null;
    this._lastOpenRequestEvent = null;
  }
  getProcessedEvents() {
    return [
      RoomEngineToWidgetEvent.REQUEST_HIGH_SCORE_DISPLAY,
      RoomEngineToWidgetEvent.REQUEST_HIDE_HIGH_SCORE_DISPLAY,
    ];
  }
  processEvent(event) {
    if (!(this.disposed || event == null))
      switch (event.type) {
        case RoomEngineToWidgetEvent.REQUEST_HIGH_SCORE_DISPLAY: {
          let requestEvent = event;
          let roomObject = this._container?.roomEngine?.getRoomObject(
            requestEvent.roomId,
            requestEvent.objectId,
            requestEvent.category,
          );
          if (roomObject != null) {
            let model = roomObject.getModel();
            if (model != null) {
              let highScoreStuffData = new HighScoreStuffData();
              highScoreStuffData.initializeFromRoomObjectModel(model);
              this._widget?.open(requestEvent.objectId, requestEvent.roomId, highScoreStuffData);
            }
            this._lastOpenRequestEvent = requestEvent;
          }
          break;
        }
        case RoomEngineToWidgetEvent.REQUEST_HIDE_HIGH_SCORE_DISPLAY: {
          let hideEvent = event;
          if (hideEvent.roomId === this._widget?.roomId && hideEvent.objectId === this._widget?.roomObjId) {
            this._widget.close();
          }
          break;
        }
      }
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  update() {
    if (
      this._lastOpenRequestEvent == null ||
      this._widget == null ||
      !this._widget.isOpen ||
      this._widget.roomId !== this._lastOpenRequestEvent.roomId ||
      this._widget.roomObjId !== this._lastOpenRequestEvent.objectId
    )
      return;
    let roomObjectScreenLocation = this._container?.roomEngine?.getRoomObjectScreenLocation(
      this._lastOpenRequestEvent.roomId,
      this._lastOpenRequestEvent.objectId,
      this._lastOpenRequestEvent.category,
    );
    if (roomObjectScreenLocation != null) {
      this._widget.setRelativePositionToRoomObjectAt(roomObjectScreenLocation.x, roomObjectScreenLocation.y);
    }
  }
};
