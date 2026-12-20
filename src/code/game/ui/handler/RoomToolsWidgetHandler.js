var RoomToolsWidgetHandler = class {
  static {
    __name(this, "RoomToolsWidgetHandler");
  }
  _disposed = false;
  _widget = null;
  _container = null;
  _navigator = null;
  _guestRoomResultEvent = null;
  set widget(widget) {
    this._widget = widget;
  }
  get type() {
    return RoomWidgetEnum.ROOM_TOOLS;
  }
  set container(container) {
    this._container?.sessionDataManager?.events.removeEventListener?.(
      SessionDataPreferencesEvent.UPDATED,
      this.onSessionDataPreferences,
    );
    if (this._container?.connection != null && this._guestRoomResultEvent != null) {
      this._container.connection.removeMessageEvent(this._guestRoomResultEvent);
    }
    this._container = container;
    this._navigator = container?.navigator ?? null;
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
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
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
  goToPrivateRoom(roomId) {
    this._navigator?.goToPrivateRoom(roomId);
  }
  rateRoom() {
    this._container?.connection?.send(new RateFlatMessageComposer(1));
  }
  get canRate() {
    return this._navigator?.canRateRoom() ?? false;
  }
  onRoomInfo = __name((guestRoomResultEvent) => {
    let parser = ClassUtils.getParserAs(guestRoomResultEvent, GetGuestRoomResultMessageParser);
    if (parser == null) return;
    let data = parser?.data;
    if (data != null) {
      this._widget?.updateRoomData(data);
    }
    if (parser?.enterRoom === true && data != null && this._widget != null) {
      let ownerText = data.showOwner
        ? `${this._widget.localizations?.getLocalizationWithParams("room.tool.room.owner.prefix", "By") ?? "By"} ${data.ownerName}`
        : (this._widget.localizations?.getLocalizationWithParams("room.tool.public.room", "Public room") ??
          "Public room");
      this._widget.showRoomInfo(true, data.roomName, ownerText, data.tags);
      this._widget.storeRoomData(data);
      this._widget.enterNewRoom(data.flatId);
    }
  }, "onRoomInfo");
  onSessionDataPreferences = __name((event) => {}, "onSessionDataPreferences");
};
