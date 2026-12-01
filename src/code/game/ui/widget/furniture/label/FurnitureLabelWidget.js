var FurnitureLabelWidget = class extends RoomWidgetBase {
  static {
    __name(this, "FurnitureLabelWidget");
  }
  _labelHandler;
  _widgetRoot;
  _labelViews = new HabboMap();
  _labelSettingsView = null;
  constructor(e, r, t = null, i = null) {
    super(e, r, t, i);
    this._widgetRoot = r.createWindow(
      "room_widget_furniture_label_background_container",
      "",
      WindowType.WINDOW_TYPE_CONTAINER,
      WindowStyle.WINDOW_STYLE_DEFAULT,
      // patch 006-furniture-label-container
      WindowParam.WINDOW_PARAM_NULL,
      new FlashRectangle(0, 0, 10, 10),
      null,
      0,
      // end patch 006-furniture-label-container
    );
    this._widgetRoot.desktop.addChild(this._widgetRoot);
    this.resizeRootToDesktop();
    this._widgetRoot.addEventListener(WindowEvent.WINDOW_EVENT_ACTIVATE, this.onRootActivate);
    this._widgetRoot.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.resizeRootToDesktop);
    if (!(e instanceof FurnitureLabelWidgetHandler))
      throw new TypeError("FurnitureLabelWidget requires its source handler");
    this._labelHandler = e;
    this._labelHandler.widget = this;
  }
  get mainWindow() {
    return this._widgetRoot;
  }
  toggleLabel(e, r) {
    let t = this.getLabelData(e, r);
    if (!this.canView(t)) {
      this.removeLabel(r);
      return;
    }
    let i = this._labelViews.getValue(r) ?? null;
    if (i != null && i.isOpen) {
      i.setOpen(false);
      return;
    }
    if (i == null) {
      i = this.createView(e, r);
      i.applyData(t, this._labelHandler.canModify);
    }
    i.setOpen(true);
  }
  hoverLabel(e, r, t) {
    let i = this._labelViews.getValue(r) ?? null;
    if (!t) {
      i?.setHovered(false);
      return;
    }
    let s = this.getLabelData(e, r);
    if (!this.canView(s)) {
      this.removeLabel(r);
      return;
    }
    if (i == null) {
      i = this.createView(e, r);
      i.applyData(s, this._labelHandler.canModify);
    }
    i.setHovered(true);
  }
  refreshLabel(e, r) {
    let t = this.getLabelData(e, r);
    if (!this.canView(t)) {
      this.removeLabel(r);
      return;
    }
    let i = this._labelViews.getValue(r) ?? null;
    if (i == null) {
      if (!t.alwaysOpen) return;
      i = this.createView(e, r);
    }
    i.applyData(t, this._labelHandler.canModify);
  }
  removeLabel(e) {
    this._labelViews.remove(e)?.dispose();
  }
  permissionsChanged(e, r) {
    if (!r) {
      this._labelSettingsView?.close();
    }
    for (let t of this._labelViews.getKeys()) {
      let i = this._labelViews.getValue(t);
      let s = this.getLabelData(i.roomId, t);
      if (this.canView(s)) {
        i.applyData(s, r);
      } else {
        this.removeLabel(t);
      }
    }
  }
  updatePositions() {
    for (let e of this._labelViews.getValues())
      if (e.needsPositionUpdate) {
        let r = this._labelHandler.container;
        e.updatePosition(r.roomEngine, r.getFirstCanvasId(), r.getRoomViewRect());
      }
  }
  registerUpdateEvents(e) {
    if (e != null) {
      for (let r of this.roomObjectUpdateEventTypes) e.addEventListener(r, this.onRoomObjectUpdate);
      e.addEventListener(RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_UPDATED, this.onFurnitureLabelUpdate);
      e.addEventListener(RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_SETTINGS_OPEN, this.onSettingsOpen);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      for (let r of this.roomObjectUpdateEventTypes) e.removeEventListener(r, this.onRoomObjectUpdate);
      e.removeEventListener(RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_UPDATED, this.onFurnitureLabelUpdate);
      e.removeEventListener(RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_SETTINGS_OPEN, this.onSettingsOpen);
      super.unregisterUpdateEvents(e);
    }
  }
  get roomObjectUpdateEventTypes() {
    return [
      RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED,
      RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER,
      RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT,
      RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED,
    ];
  }
  onRoomObjectUpdate = __name((e) => {
    if (e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE)
      switch (e.type) {
        case RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED:
          if (!e.modifierKey) {
            this.toggleLabel(e.roomId, e.id);
          }
          break;
        case RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER:
          this.hoverLabel(e.roomId, e.id, true);
          break;
        case RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT:
          this.hoverLabel(e.roomId, e.id, false);
          break;
        case RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED:
          this.removeLabel(e.id);
          break;
      }
  }, "onRoomObjectUpdate");
  onFurnitureLabelUpdate = __name((e) => {
    this.refreshLabel(e.roomId, e.furnitureId);
  }, "onFurnitureLabelUpdate");
  onSettingsOpen = __name((e) => {
    if (!this._labelHandler.canModify) return;
    let r = this.getLabelData(e.roomId, e.furnitureId);
    if (!(r == null || r.type !== FurnitureLabelData.TYPE_LABEL)) {
      this._labelSettingsView ??= new FurnitureLabelSettingsView(this, this._labelHandler);
      this._labelSettingsView.open(e.furnitureId, r);
    }
  }, "onSettingsOpen");
  createView(e, r) {
    let t = new FurnitureLabelView(this, this._labelHandler, this._widgetRoot, e, r);
    this._labelViews.add(r, t);
    return t;
  }
  getLabelData(e, r) {
    let t = this._labelHandler.container.roomEngine.getRoomObject(
      e,
      r,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (t == null) return null;
    let i = t.getModel().getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA);
    return i instanceof FurnitureLabelData ? i : null;
  }
  canView(e) {
    return e == null
      ? false
      : e.type === FurnitureLabelData.TYPE_LABEL
        ? e.visibility === FurnitureLabelData.VISIBILITY_EVERYONE || this._labelHandler.canRead
        : this._labelHandler.canRead;
  }
  disposeViews() {
    for (let e of this._labelViews.getValues()) e.dispose();
    this._labelViews.reset();
  }
  onRootActivate = __name((...e) => {
    e[0].stopPropagation();
  }, "onRootActivate");
  resizeRootToDesktop = __name((e = null) => {
    this._widgetRoot.width = this._widgetRoot.desktop.width;
    this._widgetRoot.height = this._widgetRoot.desktop.height;
  }, "resizeRootToDesktop");
  dispose() {
    if (!this.disposed) {
      this._labelHandler.widget = null;
      this._labelSettingsView?.dispose();
      this._labelSettingsView = null;
      this.disposeViews();
      this._labelViews.dispose();
      this._labelViews = null;
      this._widgetRoot.removeEventListener(WindowEvent.WINDOW_EVENT_ACTIVATE, this.onRootActivate);
      this._widgetRoot.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.resizeRootToDesktop);
      this._widgetRoot.dispose();
      this._widgetRoot = null;
      this._labelHandler = null;
      super.dispose();
    }
  }
};
