var FurniChooserWidgetHandler = class {
  static {
    __name(this, "FurniChooserWidgetHandler");
  }
  _container = null;
  _previewerDisposed = false;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FURNI_CHOOSER;
  }
  get container() {
    return this._container;
  }
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER,
      RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER_ADD,
      RoomWidgetRoomObjectMessage.SELECT_OBJECT,
    ];
  }
  getRoomObject(objectId, category) {
    let roomSession = this._container?.roomSession;
    return roomSession
      ? (this._container?.roomEngine?.getRoomObject(roomSession.roomId, objectId, category) ?? null)
      : null;
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null || this._container == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER:
        this.sendFurniChooserContent();
        break;
      case RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER_ADD: {
        if (!(roomWidgetMessage instanceof RoomWidgetRequestWidgetMessage)) break;
        let addMessage = roomWidgetMessage;
        let roomObject = this.getRoomObject(addMessage.id, addMessage.category);
        let chooserItem = this.createChooserItem(roomObject, addMessage.category);
        if (chooserItem != null) {
          this._container.events?.dispatchEvent?.(
            new RoomWidgetChooserContentEvent(
              RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT_ADD,
              [chooserItem],
              this._container.sessionDataManager?.isAnyRoomController ?? false,
            ),
          );
        }
        break;
      }
      case RoomWidgetRoomObjectMessage.SELECT_OBJECT: {
        if (!(roomWidgetMessage instanceof RoomWidgetRoomObjectMessage)) break;
        let selectMessage = roomWidgetMessage;
        if (
          selectMessage.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
          selectMessage.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
        ) {
          this._container.roomEngine?.selectRoomObject(
            this._container.roomSession?.roomId ?? 0,
            selectMessage.id,
            selectMessage.category,
          );
        }
        break;
      }
    }
    return null;
  }
  createChooserItem(roomObject, category) {
    if (roomObject == null || this._container == null) return null;
    let furniTypeId;
    let furniData;
    let itemName;
    let ownerName;
    if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      let model = roomObject.getModel();
      return model == null
        ? null
        : ((furniTypeId = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID)),
          (furniData = this._container.sessionDataManager?.getFloorItemData(furniTypeId) ?? null),
          (itemName = furniData?.localizedName ?? roomObject.getType()),
          (ownerName = model.getString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME)),
          new ChooserItem(roomObject.getId(), RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE, itemName, ownerName));
    }
    if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      let type = roomObject.getType();
      let model = roomObject.getModel();
      if (model == null) return null;
      if (type.indexOf("poster") === 0) {
        let posterNumber = Number.parseInt(type.replace("poster", ""), 10);
        itemName =
          this._container.localization?.getLocalization(`poster_${posterNumber}_name`, `poster_${posterNumber}_name`) ??
          `poster_${posterNumber}_name`;
      } else {
        furniTypeId = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
        furniData = this._container.sessionDataManager?.getWallItemData(furniTypeId) ?? null;
        itemName = furniData != null && furniData.localizedName.length > 0 ? furniData.localizedName : type;
      }
      ownerName = model.getString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME);
      return new ChooserItem(roomObject.getId(), RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM, itemName, ownerName);
    }
    return null;
  }
  sendFurniChooserContent() {
    if (
      this._container?.roomSession == null ||
      this._container.roomEngine == null ||
      this._container.roomSession.userDataManager == null
    )
      return;
    let roomId = this._container.roomSession.roomId;
    let chooserItems = [];
    let objectCount = this._container.roomEngine.getRoomObjectCount(
      roomId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    for (let i = 0; i < objectCount; i += 1) {
      let roomObjectWithIndex = this._container.roomEngine.getRoomObjectWithIndex(
        roomId,
        i,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      );
      let chooserItem = this.createChooserItem(roomObjectWithIndex, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
      if (chooserItem != null) {
        chooserItems.push(chooserItem);
      }
    }
    objectCount = this._container.roomEngine.getRoomObjectCount(
      roomId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
    );
    for (let i = 0; i < objectCount; i += 1) {
      let roomObjectWithIndex = this._container.roomEngine.getRoomObjectWithIndex(
        roomId,
        i,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
      );
      let chooserItem = this.createChooserItem(roomObjectWithIndex, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
      if (chooserItem != null) {
        chooserItems.push(chooserItem);
      }
    }
    this._container.events?.dispatchEvent?.(
      new RoomWidgetChooserContentEvent(
        RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT,
        chooserItems,
        this._container.sessionDataManager?.isAnyRoomController ?? false,
      ),
    );
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
