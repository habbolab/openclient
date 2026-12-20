var EffectsWidgetHandler = class {
  static {
    __name(this, "EffectsWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _widget = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.EFFECTS;
  }
  set widget(widget) {
    this._widget = widget;
  }
  set container(container) {
    if (this._container?.inventory != null) {
      this._container.inventory.events.removeEventListener?.(
        HabboInventoryEffectsEvent.EFFECTS_CHANGED,
        this.onEffectsChanged,
      );
    }
    this._container = container;
    if (this._container?.inventory != null) {
      this._container.inventory.events.addEventListener?.(
        HabboInventoryEffectsEvent.EFFECTS_CHANGED,
        this.onEffectsChanged,
      );
    }
  }
  get container() {
    return this._container;
  }
  dispose() {
    if (!this._disposed) {
      this.container = null;
      this._widget = null;
      this._disposed = true;
    }
  }
  onEffectsChanged = __name((event) => {
    this._widget?.open();
  }, "onEffectsChanged");
  getWidgetMessages() {
    return [RoomWidgetRequestWidgetMessage.REQUEST_EFFECTS];
  }
  getProcessedEvents() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetRequestWidgetMessage.REQUEST_EFFECTS:
        this._widget?.open();
        break;
    }
    return null;
  }
  processEvent(event) {}
  update() {}
};
