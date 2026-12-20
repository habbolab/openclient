var FurnitureLabelWidget = class extends RoomWidgetBase {
  static {
    __name(this, "FurnitureLabelWidget");
  }
  _labelHandler;
  _widgetRoot;
  _labelViews = new HabboMap();
  _labelSettingsView = null;
  constructor(labelHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(labelHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._widgetRoot = windowManagerComponent.createWindow(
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
    if (!(labelHandler instanceof FurnitureLabelWidgetHandler))
      throw new TypeError("FurnitureLabelWidget requires its source handler");
    this._labelHandler = labelHandler;
    this._labelHandler.widget = this;
  }
  get mainWindow() {
    return this._widgetRoot;
  }
  toggleLabel(roomId, furnitureId) {
    let labelData = this.getLabelData(roomId, furnitureId);
    if (!this.canView(labelData)) {
      this.removeLabel(furnitureId);
      return;
    }
    let labelView = this._labelViews.getValue(furnitureId) ?? null;
    if (labelView != null && labelView.isOpen) {
      labelView.setOpen(false);
      return;
    }
    if (labelView == null) {
      labelView = this.createView(roomId, furnitureId);
      labelView.applyData(labelData, this._labelHandler.canModify);
    }
    labelView.setOpen(true);
  }
  hoverLabel(roomId, furnitureId, isHovered) {
    let labelView = this._labelViews.getValue(furnitureId) ?? null;
    if (!isHovered) {
      labelView?.setHovered(false);
      return;
    }
    let labelData = this.getLabelData(roomId, furnitureId);
    if (!this.canView(labelData)) {
      this.removeLabel(furnitureId);
      return;
    }
    if (labelView == null) {
      labelView = this.createView(roomId, furnitureId);
      labelView.applyData(labelData, this._labelHandler.canModify);
    }
    labelView.setHovered(true);
  }
  refreshLabel(roomId, furnitureId) {
    let labelData = this.getLabelData(roomId, furnitureId);
    if (!this.canView(labelData)) {
      this.removeLabel(furnitureId);
      return;
    }
    let labelView = this._labelViews.getValue(furnitureId) ?? null;
    if (labelView == null) {
      if (!labelData.alwaysOpen) return;
      labelView = this.createView(roomId, furnitureId);
    }
    labelView.applyData(labelData, this._labelHandler.canModify);
  }
  removeLabel(furnitureId) {
    this._labelViews.remove(furnitureId)?.dispose();
  }
  permissionsChanged(canRead, canModify) {
    if (!canModify) {
      this._labelSettingsView?.close();
    }
    for (let furnitureId of this._labelViews.getKeys()) {
      let value = this._labelViews.getValue(furnitureId);
      let labelData = this.getLabelData(value.roomId, furnitureId);
      if (this.canView(labelData)) {
        value.applyData(labelData, canModify);
      } else {
        this.removeLabel(furnitureId);
      }
    }
  }
  updatePositions() {
    for (let labelView of this._labelViews.getValues())
      if (labelView.needsPositionUpdate) {
        let container = this._labelHandler.container;
        labelView.updatePosition(container.roomEngine, container.getFirstCanvasId(), container.getRoomViewRect());
      }
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      for (let eventType of this.roomObjectUpdateEventTypes)
        eventDispatcher.addEventListener(eventType, this.onRoomObjectUpdate);
      eventDispatcher.addEventListener(
        RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_UPDATED,
        this.onFurnitureLabelUpdate,
      );
      eventDispatcher.addEventListener(
        RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_SETTINGS_OPEN,
        this.onSettingsOpen,
      );
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      for (let eventType of this.roomObjectUpdateEventTypes)
        eventDispatcher.removeEventListener(eventType, this.onRoomObjectUpdate);
      eventDispatcher.removeEventListener(
        RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_UPDATED,
        this.onFurnitureLabelUpdate,
      );
      eventDispatcher.removeEventListener(
        RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_SETTINGS_OPEN,
        this.onSettingsOpen,
      );
      super.unregisterUpdateEvents(eventDispatcher);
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
  onRoomObjectUpdate = __name((event) => {
    if (event.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE)
      switch (event.type) {
        case RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED:
          if (!event.modifierKey) {
            this.toggleLabel(event.roomId, event.id);
          }
          break;
        case RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER:
          this.hoverLabel(event.roomId, event.id, true);
          break;
        case RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT:
          this.hoverLabel(event.roomId, event.id, false);
          break;
        case RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED:
          this.removeLabel(event.id);
          break;
      }
  }, "onRoomObjectUpdate");
  onFurnitureLabelUpdate = __name((event) => {
    this.refreshLabel(event.roomId, event.furnitureId);
  }, "onFurnitureLabelUpdate");
  onSettingsOpen = __name((event) => {
    if (!this._labelHandler.canModify) return;
    let labelData = this.getLabelData(event.roomId, event.furnitureId);
    if (!(labelData == null || labelData.type !== FurnitureLabelData.TYPE_LABEL)) {
      this._labelSettingsView ??= new FurnitureLabelSettingsView(this, this._labelHandler);
      this._labelSettingsView.open(event.furnitureId, labelData);
    }
  }, "onSettingsOpen");
  createView(roomId, furnitureId) {
    let furnitureLabelView = new FurnitureLabelView(this, this._labelHandler, this._widgetRoot, roomId, furnitureId);
    this._labelViews.add(furnitureId, furnitureLabelView);
    return furnitureLabelView;
  }
  getLabelData(roomId, furnitureId) {
    let roomObject = this._labelHandler.container.roomEngine.getRoomObject(
      roomId,
      furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject == null) return null;
    let object = roomObject.getModel().getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA);
    return object instanceof FurnitureLabelData ? object : null;
  }
  canView(furnitureLabelData) {
    return furnitureLabelData == null
      ? false
      : furnitureLabelData.type === FurnitureLabelData.TYPE_LABEL
        ? furnitureLabelData.visibility === FurnitureLabelData.VISIBILITY_EVERYONE || this._labelHandler.canRead
        : this._labelHandler.canRead;
  }
  disposeViews() {
    for (let labelView of this._labelViews.getValues()) labelView.dispose();
    this._labelViews.reset();
  }
  onRootActivate = __name((...args) => {
    args[0].stopPropagation();
  }, "onRootActivate");
  resizeRootToDesktop = __name((event = null) => {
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
