var CustomUserNotificationWidgetHandler = class {
  static {
    __name(this, "CustomUserNotificationWidgetHandler");
  }
  _container = null;
  _previewerDisposed = false;
  _widget = null;
  _customUserNotificationWidgetHandlerCustomUserNotificationEvent = null;
  get type() {
    return RoomWidgetEnum.CUSTOM_USER_NOTIFICATION;
  }
  set widget(widget) {
    this._widget = widget;
  }
  set container(container) {
    if (
      this._container?.connection != null &&
      this._customUserNotificationWidgetHandlerCustomUserNotificationEvent != null
    ) {
      this._container.connection.removeMessageEvent(
        this._customUserNotificationWidgetHandlerCustomUserNotificationEvent,
      );
    }
    this._container = container;
    if (this._container?.connection != null) {
      this._customUserNotificationWidgetHandlerCustomUserNotificationEvent = new CustomUserNotificationMessageEvent(
        this.onFurnitureUsageRequirementMissingMessage,
      );
      this._container.connection.addMessageEvent(this._customUserNotificationWidgetHandlerCustomUserNotificationEvent);
    }
  }
  get container() {
    return this._container;
  }
  getWidgetMessages() {
    return [];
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
    if (!this.disposed) {
      if (
        this._container?.connection != null &&
        this._customUserNotificationWidgetHandlerCustomUserNotificationEvent != null
      ) {
        this._container.connection.removeMessageEvent(
          this._customUserNotificationWidgetHandlerCustomUserNotificationEvent,
        );
      }
      this._customUserNotificationWidgetHandlerCustomUserNotificationEvent = null;
      this._widget = null;
      this._container = null;
      this._previewerDisposed = true;
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  onFurnitureUsageRequirementMissingMessage = __name((event) => {
    let code = event.getParser().code;
    if (this._widget != null)
      switch (code) {
        case 1:
          this._widget.open(CustomUserNotificationWidget.TYPE_COSTUMEHOPPER);
          break;
        case 2:
          this._widget.open(CustomUserNotificationWidget.TYPE_VIPHOPPER);
          break;
        case 3:
          this._widget.open(CustomUserNotificationWidget.TYPE_VIPGATE);
          break;
        case 4:
          this._widget.open(CustomUserNotificationWidget.TYPE_RESPECT_VOTE_FAILED_NO_STAGE);
          break;
        case 5:
          this._widget.open(CustomUserNotificationWidget.TYPE_RESPECT_VOTE_FAILED_NO_AUDIENCE);
          break;
      }
  }, "onFurnitureUsageRequirementMissingMessage");
};
