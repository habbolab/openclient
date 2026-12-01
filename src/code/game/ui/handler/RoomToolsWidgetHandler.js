var RoomToolsWidgetHandler = class {
  static {
    __name(this, "RoomToolsWidgetHandler");
  }
  _disposed = false;
  _widget = null;
  _container = null;
  _navigator = null;
  _guestRoomResultEvent = null;
  set widget(e) {
    this._widget = e;
  }
  get type() {
    return RoomWidgetEnum.ROOM_TOOLS;
  }
  set container(e) {
    this._container?.sessionDataManager?.events.removeEventListener?.(
      SessionDataPreferencesEvent.UPDATED,
      this.onSessionDataPreferences,
    );
    if (this._container?.connection != null && this._guestRoomResultEvent != null) {
      this._container.connection.removeMessageEvent(this._guestRoomResultEvent);
    }
    this._container = e;
    this._navigator = e?.navigator ?? null;
    if (this._container == null) {
      this._guestRoomResultEvent = null;
      return;
    }
    this._container.sessionDataManager?.events.addEventListener?.(
      SessionDataPreferencesEvent.UPDATED,
      this.onSessionDataPreferences,
    );
    this._guestRoomResultEvent = new GetGuestRoomResultEvent(this.onRoomInfo);
    this._container.connection?.addMessageEvent(this._guestRoomResultEvent);
  }
  get containerRef() {
    return this._container;
  }
  get navigator() {
    return this._navigator;
  }
  get sessionDataManager() {
    return this._container?.sessionDataManager ?? null;
  }
  get disposed() {
    return this._disposed;
  }
  getWidgetMessages() {
    return [RoomWidgetZoomToggleMessage.ZOOM_TOGGLE];
  }
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(e) {}
  update() {}
  dispose() {
    this._disposed = true;
    if (this._container?.connection != null && this._guestRoomResultEvent != null) {
      this._container.connection.removeMessageEvent(this._guestRoomResultEvent);
    }
    this._container?.sessionDataManager?.events.removeEventListener?.(
      SessionDataPreferencesEvent.UPDATED,
      this.onSessionDataPreferences,
    );
    this._guestRoomResultEvent = null;
    this._navigator = null;
    this._widget = null;
    this._container = null;
  }
  toggleRoomInfoWindow() {
    this._navigator?.toggleRoomInfoVisibility();
  }
  goToPrivateRoom(e) {
    this._navigator?.goToPrivateRoom(e);
  }
  rateRoom() {
    this._container?.connection?.send(new RateFlatMessageComposer(1));
  }
  get canRate() {
    return this._navigator?.canRateRoom() ?? false;
  }
  onRoomInfo = __name((e) => {
    let t = ClassUtils.getParserAs(e, GetGuestRoomResultMessageParser);
    if (t == null) return;
    let r = t?.data;
    if (r != null) {
      this._widget?.updateRoomData(r);
    }
    if (t?.enterRoom === true && r != null && this._widget != null) {
      let a = r.showOwner
        ? `${this._widget.localizations?.getLocalizationWithParams("room.tool.room.owner.prefix", "By") ?? "By"} ${r.ownerName}`
        : (this._widget.localizations?.getLocalizationWithParams("room.tool.public.room", "Public room") ??
          "Public room");
      this._widget.showRoomInfo(true, r.roomName, a, r.tags);
      this._widget.storeRoomData(r);
      this._widget.enterNewRoom(r.flatId);
    }
  }, "onRoomInfo");
  onSessionDataPreferences = __name((e) => {}, "onSessionDataPreferences");
};
