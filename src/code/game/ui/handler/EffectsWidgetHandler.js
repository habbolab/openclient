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
  set widget(e) {
    this._widget = e;
  }
  set container(e) {
    if (this._container?.inventory != null) {
      this._container.inventory.events.removeEventListener?.(
        HabboInventoryEffectsEvent.EFFECTS_CHANGED,
        this.onEffectsChanged,
      );
    }
    this._container = e;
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
  onEffectsChanged = __name((e) => {
    this._widget?.open();
  }, "onEffectsChanged");
  getWidgetMessages() {
    return [RoomWidgetRequestWidgetMessage.REQUEST_EFFECTS];
  }
  getProcessedEvents() {
    return [];
  }
  processWidgetMessage(e) {
    if (e == null) return null;
    switch (e.type) {
      case RoomWidgetRequestWidgetMessage.REQUEST_EFFECTS:
        this._widget?.open();
        break;
    }
    return null;
  }
  processEvent(e) {}
  update() {}
};
