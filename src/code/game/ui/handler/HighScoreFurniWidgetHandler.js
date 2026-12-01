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
  set widget(e) {
    this._widget = e;
  }
  set container(e) {
    this._container?.removeUpdateListener(this);
    this._container = e;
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
  processEvent(e) {
    if (!(this.disposed || e == null))
      switch (e.type) {
        case RoomEngineToWidgetEvent.REQUEST_HIGH_SCORE_DISPLAY: {
          let t = e;
          let r = this._container?.roomEngine?.getRoomObject(t.roomId, t.objectId, t.category);
          if (r != null) {
            let a = r.getModel();
            if (a != null) {
              let s = new HighScoreStuffData();
              s.initializeFromRoomObjectModel(a);
              this._widget?.open(t.objectId, t.roomId, s);
            }
            this._lastOpenRequestEvent = t;
          }
          break;
        }
        case RoomEngineToWidgetEvent.REQUEST_HIDE_HIGH_SCORE_DISPLAY: {
          let t = e;
          if (t.roomId === this._widget?.roomId && t.objectId === this._widget?.roomObjId) {
            this._widget.close();
          }
          break;
        }
      }
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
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
    let e = this._container?.roomEngine?.getRoomObjectScreenLocation(
      this._lastOpenRequestEvent.roomId,
      this._lastOpenRequestEvent.objectId,
      this._lastOpenRequestEvent.category,
    );
    if (e != null) {
      this._widget.setRelativePositionToRoomObjectAt(e.x, e.y);
    }
  }
};
