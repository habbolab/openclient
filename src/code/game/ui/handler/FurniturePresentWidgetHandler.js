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
  set container(e) {
    this._container = e;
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
  processWidgetMessage(e) {
    switch (e.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PRESENT_WIDGET: {
        if (!(e instanceof RoomWidgetFurniToWidgetMessage)) break;
        let t = e;
        let r = this._container?.roomEngine?.getRoomObject(t.roomId, t.id, t.category);
        if (r == null) break;
        let a = r.getModel();
        if (a == null) break;
        this._objectId = t.id;
        let s = a.getString(RoomObjectVariableEnum.FURNITURE_DATA);
        if (s == null) {
          s = "";
        }
        let o = a.getString(RoomObjectVariableEnum.FURNITURE_PURCHASER_NAME);
        let d = a.getString(RoomObjectVariableEnum.FURNITURE_PURCHASER_FIGURE);
        let c = a.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
        let f = a.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
        let l = this._container?.roomEngine?.getFurnitureImage(c, new Vector3d(180), 32, null, 0, f);
        let b = a.getNumber(RoomObjectVariableEnum.FURNITURE_TRUSTED_SENDER) === 1;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetPresentDataUpdateEvent(
            RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO,
            t.id,
            s,
            this._container?.isOwnerOfFurniture(r) ?? false,
            l?.data ?? null,
            o,
            d,
            false,
            false,
            b,
          ),
        );
        break;
      }
      case RoomWidgetPresentOpenMessage.OPEN_PRESENT: {
        if (!(e instanceof RoomWidgetPresentOpenMessage)) break;
        let t = e;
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
  imageReady(e, t) {
    if (!(this.disposed || this._container == null)) {
      this._container.events?.dispatchEvent?.(
        new RoomWidgetPresentDataUpdateEvent(
          RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_IMAGE,
          0,
          this._name,
          false,
          t,
        ),
      );
    }
  }
  imageFailed(e) {}
  getProcessedEvents() {
    return [RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED];
  }
  processEvent(e) {
    if (!(e == null || this._container?.events == null))
      switch (e.type) {
        case RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED: {
          let t = e;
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
            let c = this._container.roomEngine?.getRoomObject(
              this._container.roomSession?.roomId ?? 0,
              t.placedItemId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
            );
            if (c != null) {
              o = this._container.isOwnerOfFurniture(c);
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
                let c = t.petFigureString;
                if (c != null && c.length > 0) {
                  let f = new PetFigureData(c);
                  let l = 64;
                  if (f.typeId === PetTypeEnum.HORSE) {
                    l = 32;
                  }
                  a =
                    this._container.roomEngine?.getPetImage(
                      f.typeId,
                      f.paletteId,
                      f.color,
                      new Vector3d(90),
                      l,
                      this,
                      true,
                      0,
                      f.customParts,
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
