var FurnitureRecolorController = class {
  constructor(widget) {
    this._widget = widget;
    this._connection = this.container.connection;
    this._messageEvents = [new FurniRecolorUpdateMessageEvent(this.onFurniRecolorUpdate)];
    for (let messageEvent of this._messageEvents) this._connection.addMessageEvent(messageEvent);
  }
  static {
    __name(this, "FurnitureRecolorController");
  }
  _connection;
  _view = null;
  _roomId = 0;
  _furniId = 0;
  _pendingColor = NaN;
  _messageEvents;
  _disposed = false;
  open(furniId, category) {
    if (category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE || !this.hasRights) return;
    this._roomId = this.container.roomSession.roomId;
    this._furniId = furniId | 0;
    let furniture = this.furniture;
    if (furniture == null) return;
    let number = furniture.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR);
    if (!isNaN(number)) {
      this._pendingColor = NaN;
      this._view ??= new FurnitureRecolorView(this);
      this._view.open(furniture, number >>> 0, this.collectRoomColors());
    }
  }
  collectRoomColors() {
    let colors = [];
    let seenColors = new Set();
    let roomObjectCount = this.container.roomEngine.getRoomObjectCount(
      this._roomId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex = this.container.roomEngine.getRoomObjectWithIndex(
        this._roomId,
        i,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      );
      if (roomObjectWithIndex == null) continue;
      let number = roomObjectWithIndex.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR);
      if (!isNaN(number) && this.allowedColors.indexOf(number >>> 0) >= 0 && !seenColors.has(number)) {
        seenColors.add(number);
        colors.push(number >>> 0);
      }
    }
    return colors.sort((colorA, colorB) => colorA - colorB);
  }
  apply(pendingColor, scope) {
    pendingColor >>>= 0;
    scope |= 0;
    if (!this.hasRights || this.container.roomSession.roomId !== this._roomId || this.furniture == null) {
      this._view.hide();
      return;
    }
    if (!(this.allowedColors.indexOf(pendingColor) < 0)) {
      this._pendingColor = pendingColor;
      this.send(new RecolorFurnitureMessageComposer(this._furniId, scope, pendingColor));
    }
  }
  onFurniRecolorUpdate = __name((messageEvent) => {
    if (!(
      isNaN(this._pendingColor) ||
      this.container.roomSession == null ||
      this.container.roomSession.roomId !== this._roomId
    ))
      for (let update of messageEvent.getParser().updates) {
        let color = ((update.red << 16) | (update.green << 8) | update.blue) >>> 0;
        if (color === this._pendingColor && update.furniIds.indexOf(this._furniId) >= 0) {
          this._pendingColor = NaN;
          this._view.updateOriginalColor(color);
          this._view.updateRoomColors(this.collectRoomColors());
          return;
        }
      }
  }, "onFurniRecolorUpdate");
  onFurnitureRemoved(furniId, category) {
    if (
      this._view != null &&
      furniId === this._furniId &&
      category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    ) {
      this._view.hide();
    }
  }
  send(messageComposer) {
    this.container.connection.send(messageComposer);
  }
  get hasRights() {
    let roomSession = this.container.roomSession;
    return (
      roomSession != null &&
      !roomSession.playTestMode &&
      (roomSession.isRoomOwner ||
        roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
        this.container.sessionDataManager.isAnyRoomController)
    );
  }
  get furniture() {
    return this.container.roomEngine.getRoomObject(
      this._roomId,
      this._furniId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
  }
  get allowedColors() {
    let furniture = this.furniture;
    if (furniture == null) return [];
    let typeId = furniture.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) | 0;
    let floorItemData = this.container.sessionDataManager.getFloorItemData(typeId);
    return floorItemData == null
      ? []
      : RecolorableFurniturePalette.getColors(this._widget.config, floorItemData.className);
  }
  get container() {
    return this._widget.handlerContainer;
  }
  get assets() {
    return this._widget.assets;
  }
  get roomEngine() {
    return this.container.roomEngine;
  }
  get windowManager() {
    return this._widget.windowManager;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      for (let messageEvent of this._messageEvents) this._connection.removeMessageEvent(messageEvent);
      this._messageEvents = null;
      this._connection = null;
      this._view?.dispose();
      this._view = null;
      this._widget = null;
    }
  }
};
