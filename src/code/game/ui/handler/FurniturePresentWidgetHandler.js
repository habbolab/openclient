var FurniturePresentWidgetHandler = class FurniturePresentWidgetHandler {
  static {
    __name(this, "FurniturePresentWidgetHandler");
  }
  static TYPE_FLOOR = "floor";
  static TYPE_WALLPAPER = "wallpaper";
  static TYPE_LANDSCAPE = "landscape";
  static TYPE_POSTER = "poster";
  _previewerDisposed = false;
  _container = null;
  _objectId = -1;
  _name = "";
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FURNI_PRESENT_WIDGET;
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
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PRESENT_WIDGET,
      RoomWidgetPresentOpenMessage.OPEN_PRESENT,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PRESENT_WIDGET: {
        if (!(roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage)) break;
        let t = roomWidgetMessage;
        let roomObject = this._container?.roomEngine?.getRoomObject(t.roomId, t.id, t.category);
        if (roomObject == null) break;
        let model = roomObject.getModel();
        if (model == null) break;
        this._objectId = t.id;
        let s = model.getString(RoomObjectVariableEnum.FURNITURE_DATA);
        if (s == null) {
          s = "";
        }
        let string = model.getString(RoomObjectVariableEnum.FURNITURE_PURCHASER_NAME);
        let string2 = model.getString(RoomObjectVariableEnum.FURNITURE_PURCHASER_FIGURE);
        let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
        let string3 = model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
        let furnitureImage = this._container?.roomEngine?.getFurnitureImage(
          number,
          new Vector3d(180),
          32,
          null,
          0,
          string3,
        );
        let b = model.getNumber(RoomObjectVariableEnum.FURNITURE_TRUSTED_SENDER) === 1;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetPresentDataUpdateEvent(
            RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO,
            t.id,
            s,
            this._container?.isOwnerOfFurniture(roomObject) ?? false,
            furnitureImage?.data ?? null,
            string,
            string2,
            false,
            false,
            b,
          ),
        );
        break;
      }
      case RoomWidgetPresentOpenMessage.OPEN_PRESENT: {
        if (!(roomWidgetMessage instanceof RoomWidgetPresentOpenMessage)) break;
        let t = roomWidgetMessage;
        if (t.objectId !== this._objectId) return null;
        this._container?.roomSession?.sendPresentOpenMessage(t.objectId);
        this._container?.roomEngine?.changeObjectModelData(
          this._container.roomEngine.activeRoomId,
          t.objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          RoomObjectVariableEnum.FURNITURE_DISABLE_PICKING_ANIMATION,
          1,
        );
        break;
      }
    }
    return null;
  }
  imageReady(e, bitmapData) {
    if (!(this.disposed || this._container == null)) {
      this._container.events?.dispatchEvent?.(
        new RoomWidgetPresentDataUpdateEvent(
          RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_IMAGE,
          0,
          this._name,
          false,
          bitmapData,
        ),
      );
    }
  }
  imageFailed(e) {}
  getProcessedEvents() {
    return [RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED];
  }
  processEvent(event) {
    if (!(event == null || this._container?.events == null))
      switch (event.type) {
        case RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED: {
          let t = event;
          let r = null;
          let a = null;
          let s = null;
          this._name = "";
          if (t.itemType === ProductTypeEnum.PRODUCT_TYPE_STUFF) {
            r = this._container.sessionDataManager?.getFloorItemData(t.classId) ?? null;
          } else {
            if (t.itemType === ProductTypeEnum.PRODUCT_TYPE_ITEM) {
              r = this._container.sessionDataManager?.getWallItemData(t.classId) ?? null;
            }
          }
          let o = false;
          if (t.placedInRoom) {
            let roomObject = this._container.roomEngine?.getRoomObject(
              this._container.roomSession?.roomId ?? 0,
              t.placedItemId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
            );
            if (roomObject != null) {
              o = this._container.isOwnerOfFurniture(roomObject);
            }
          }
          let d = null;
          switch (t.itemType) {
            case ProductTypeEnum.PRODUCT_TYPE_ITEM:
              if (r != null)
                switch (r.className) {
                  case FurniturePresentWidgetHandler.TYPE_FLOOR:
                    s = new RoomWidgetPresentDataUpdateEvent(
                      RoomWidgetPresentDataUpdateEvent.CONTENTS_FLOOR,
                      0,
                      this._container.localization?.getLocalization("inventory.furni.item.floor.name") ?? "",
                      o,
                      null,
                    );
                    break;
                  case FurniturePresentWidgetHandler.TYPE_LANDSCAPE:
                    s = new RoomWidgetPresentDataUpdateEvent(
                      RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_LANDSCAPE,
                      0,
                      this._container.localization?.getLocalization("inventory.furni.item.landscape.name") ?? "",
                      o,
                      null,
                    );
                    break;
                  case FurniturePresentWidgetHandler.TYPE_WALLPAPER:
                    s = new RoomWidgetPresentDataUpdateEvent(
                      RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_WALLPAPER,
                      0,
                      this._container.localization?.getLocalization("inventory.furni.item.wallpaper.name") ?? "",
                      o,
                      null,
                    );
                    break;
                  case FurniturePresentWidgetHandler.TYPE_POSTER: {
                    let c = null;
                    if (t.productCode.indexOf("poster") === 0) {
                      c = `${Number.parseInt(t.productCode.replace("poster", ""), 10)}`;
                    }
                    a = this._container.roomEngine?.getWallItemIcon(t.classId, this, c) ?? null;
                    d = this._container.sessionDataManager?.getProductData(t.productCode) ?? null;
                    if (d != null) {
                      this._name = d.name;
                    } else {
                      if (r != null) {
                        this._name = r.localizedName;
                      }
                    }
                    if (a != null) {
                      s = new RoomWidgetPresentDataUpdateEvent(
                        RoomWidgetPresentDataUpdateEvent.CONTENTS,
                        0,
                        this._name,
                        o,
                        a.data,
                      );
                    }
                    break;
                  }
                  default:
                    a = this._container.roomEngine?.getWallItemIcon(t.classId, this) ?? null;
                    if (r != null) {
                      this._name = r.localizedName;
                    }
                    if (a != null) {
                      s = new RoomWidgetPresentDataUpdateEvent(
                        RoomWidgetPresentDataUpdateEvent.CONTENTS,
                        0,
                        this._name,
                        o,
                        a.data,
                      );
                    }
                    break;
                }
              break;
            case ProductTypeEnum.PRODUCT_TYPE_CLUB:
              s = new RoomWidgetPresentDataUpdateEvent(
                RoomWidgetPresentDataUpdateEvent.CONTENTS_CLUB,
                0,
                this._container.localization?.getLocalization("widget.furni.present.hc") ?? "",
                false,
                null,
              );
              break;
            default: {
              if (t.placedItemType === ProductTypeEnum.PRODUCT_TYPE_PET) {
                let petFigureString = t.petFigureString;
                if (petFigureString != null && petFigureString.length > 0) {
                  let petFigureData = new PetFigureData(petFigureString);
                  let l = 64;
                  if (petFigureData.typeId === PetTypeEnum.HORSE) {
                    l = 32;
                  }
                  a =
                    this._container.roomEngine?.getPetImage(
                      petFigureData.typeId,
                      petFigureData.paletteId,
                      petFigureData.color,
                      new Vector3d(90),
                      l,
                      this,
                      true,
                      0,
                      petFigureData.customParts,
                    ) ?? null;
                }
              }
              if (a == null) {
                a = this._container.roomEngine?.getFurnitureImage(t.classId, new Vector3d(90), 64, this) ?? null;
              }
              d = this._container.sessionDataManager?.getProductData(t.productCode) ?? null;
              if (d != null) {
                this._name = d.name;
              } else {
                if (r != null) {
                  this._name = r.localizedName;
                }
              }
              if (t.itemType === ProductTypeEnum.PRODUCT_TYPE_CURRENCY && !this._name) {
                let c = "widget.furni.present.title";
                if (t.productCode === "Credits") {
                  c = "purse_coins";
                } else {
                  if (t.productCode === "Duckets") {
                    c = "achievements.activitypoint.0";
                  }
                }
                this._name = this._container.localization?.getLocalization(c) ?? "";
              }
              if (a != null) {
                s = new RoomWidgetPresentDataUpdateEvent(
                  RoomWidgetPresentDataUpdateEvent.CONTENTS,
                  0,
                  this._name,
                  o,
                  a.data,
                );
              }
              break;
            }
          }
          if (s != null) {
            s.classId = t.classId;
            s.itemType = t.itemType;
            s.productCode = t.productCode;
            s.placedItemId = t.placedItemId;
            s.placedInRoom = t.placedInRoom;
            s.placedItemType = t.placedItemType;
            this._container.events.dispatchEvent?.(s);
          }
          break;
        }
      }
  }
  update() {}
};
