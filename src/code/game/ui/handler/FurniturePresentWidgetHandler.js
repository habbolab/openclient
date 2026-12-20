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
        let furniMessage = roomWidgetMessage;
        let roomObject = this._container?.roomEngine?.getRoomObject(
          furniMessage.roomId,
          furniMessage.id,
          furniMessage.category,
        );
        if (roomObject == null) break;
        let model = roomObject.getModel();
        if (model == null) break;
        this._objectId = furniMessage.id;
        let text = model.getString(RoomObjectVariableEnum.FURNITURE_DATA);
        if (text == null) {
          text = "";
        }
        let string = model.getString(RoomObjectVariableEnum.FURNITURE_PURCHASER_NAME);
        let purchaserFigure = model.getString(RoomObjectVariableEnum.FURNITURE_PURCHASER_FIGURE);
        let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
        let furnitureExtras = model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
        let furnitureImage = this._container?.roomEngine?.getFurnitureImage(
          number,
          new Vector3d(180),
          32,
          null,
          0,
          furnitureExtras,
        );
        let trustedSender = model.getNumber(RoomObjectVariableEnum.FURNITURE_TRUSTED_SENDER) === 1;
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetPresentDataUpdateEvent(
            RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO,
            furniMessage.id,
            text,
            this._container?.isOwnerOfFurniture(roomObject) ?? false,
            furnitureImage?.data ?? null,
            string,
            purchaserFigure,
            false,
            false,
            trustedSender,
          ),
        );
        break;
      }
      case RoomWidgetPresentOpenMessage.OPEN_PRESENT: {
        if (!(roomWidgetMessage instanceof RoomWidgetPresentOpenMessage)) break;
        let openMessage = roomWidgetMessage;
        if (openMessage.objectId !== this._objectId) return null;
        this._container?.roomSession?.sendPresentOpenMessage(openMessage.objectId);
        this._container?.roomEngine?.changeObjectModelData(
          this._container.roomEngine.activeRoomId,
          openMessage.objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          RoomObjectVariableEnum.FURNITURE_DISABLE_PICKING_ANIMATION,
          1,
        );
        break;
      }
    }
    return null;
  }
  imageReady(imageId, bitmapData) {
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
  imageFailed(imageId) {}
  getProcessedEvents() {
    return [RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED];
  }
  processEvent(event) {
    if (!(event == null || this._container?.events == null))
      switch (event.type) {
        case RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED: {
          let presentEvent = event;
          let itemData = null;
          let image = null;
          let updateEvent = null;
          this._name = "";
          if (presentEvent.itemType === ProductTypeEnum.PRODUCT_TYPE_STUFF) {
            itemData = this._container.sessionDataManager?.getFloorItemData(presentEvent.classId) ?? null;
          } else {
            if (presentEvent.itemType === ProductTypeEnum.PRODUCT_TYPE_ITEM) {
              itemData = this._container.sessionDataManager?.getWallItemData(presentEvent.classId) ?? null;
            }
          }
          let isOwner = false;
          if (presentEvent.placedInRoom) {
            let roomObject = this._container.roomEngine?.getRoomObject(
              this._container.roomSession?.roomId ?? 0,
              presentEvent.placedItemId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
            );
            if (roomObject != null) {
              isOwner = this._container.isOwnerOfFurniture(roomObject);
            }
          }
          let productData = null;
          switch (presentEvent.itemType) {
            case ProductTypeEnum.PRODUCT_TYPE_ITEM:
              if (itemData != null)
                switch (itemData.className) {
                  case FurniturePresentWidgetHandler.TYPE_FLOOR:
                    updateEvent = new RoomWidgetPresentDataUpdateEvent(
                      RoomWidgetPresentDataUpdateEvent.CONTENTS_FLOOR,
                      0,
                      this._container.localization?.getLocalization("inventory.furni.item.floor.name") ?? "",
                      isOwner,
                      null,
                    );
                    break;
                  case FurniturePresentWidgetHandler.TYPE_LANDSCAPE:
                    updateEvent = new RoomWidgetPresentDataUpdateEvent(
                      RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_LANDSCAPE,
                      0,
                      this._container.localization?.getLocalization("inventory.furni.item.landscape.name") ?? "",
                      isOwner,
                      null,
                    );
                    break;
                  case FurniturePresentWidgetHandler.TYPE_WALLPAPER:
                    updateEvent = new RoomWidgetPresentDataUpdateEvent(
                      RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_WALLPAPER,
                      0,
                      this._container.localization?.getLocalization("inventory.furni.item.wallpaper.name") ?? "",
                      isOwner,
                      null,
                    );
                    break;
                  case FurniturePresentWidgetHandler.TYPE_POSTER: {
                    let posterId = null;
                    if (presentEvent.productCode.indexOf("poster") === 0) {
                      posterId = `${Number.parseInt(presentEvent.productCode.replace("poster", ""), 10)}`;
                    }
                    image = this._container.roomEngine?.getWallItemIcon(presentEvent.classId, this, posterId) ?? null;
                    productData = this._container.sessionDataManager?.getProductData(presentEvent.productCode) ?? null;
                    if (productData != null) {
                      this._name = productData.name;
                    } else {
                      if (itemData != null) {
                        this._name = itemData.localizedName;
                      }
                    }
                    if (image != null) {
                      updateEvent = new RoomWidgetPresentDataUpdateEvent(
                        RoomWidgetPresentDataUpdateEvent.CONTENTS,
                        0,
                        this._name,
                        isOwner,
                        image.data,
                      );
                    }
                    break;
                  }
                  default:
                    image = this._container.roomEngine?.getWallItemIcon(presentEvent.classId, this) ?? null;
                    if (itemData != null) {
                      this._name = itemData.localizedName;
                    }
                    if (image != null) {
                      updateEvent = new RoomWidgetPresentDataUpdateEvent(
                        RoomWidgetPresentDataUpdateEvent.CONTENTS,
                        0,
                        this._name,
                        isOwner,
                        image.data,
                      );
                    }
                    break;
                }
              break;
            case ProductTypeEnum.PRODUCT_TYPE_CLUB:
              updateEvent = new RoomWidgetPresentDataUpdateEvent(
                RoomWidgetPresentDataUpdateEvent.CONTENTS_CLUB,
                0,
                this._container.localization?.getLocalization("widget.furni.present.hc") ?? "",
                false,
                null,
              );
              break;
            default: {
              if (presentEvent.placedItemType === ProductTypeEnum.PRODUCT_TYPE_PET) {
                let petFigureString = presentEvent.petFigureString;
                if (petFigureString != null && petFigureString.length > 0) {
                  let petFigureData = new PetFigureData(petFigureString);
                  let imageSize = 64;
                  if (petFigureData.typeId === PetTypeEnum.HORSE) {
                    imageSize = 32;
                  }
                  image =
                    this._container.roomEngine?.getPetImage(
                      petFigureData.typeId,
                      petFigureData.paletteId,
                      petFigureData.color,
                      new Vector3d(90),
                      imageSize,
                      this,
                      true,
                      0,
                      petFigureData.customParts,
                    ) ?? null;
                }
              }
              if (image == null) {
                image =
                  this._container.roomEngine?.getFurnitureImage(presentEvent.classId, new Vector3d(90), 64, this) ??
                  null;
              }
              productData = this._container.sessionDataManager?.getProductData(presentEvent.productCode) ?? null;
              if (productData != null) {
                this._name = productData.name;
              } else {
                if (itemData != null) {
                  this._name = itemData.localizedName;
                }
              }
              if (presentEvent.itemType === ProductTypeEnum.PRODUCT_TYPE_CURRENCY && !this._name) {
                let localizationKey = "widget.furni.present.title";
                if (presentEvent.productCode === "Credits") {
                  localizationKey = "purse_coins";
                } else {
                  if (presentEvent.productCode === "Duckets") {
                    localizationKey = "achievements.activitypoint.0";
                  }
                }
                this._name = this._container.localization?.getLocalization(localizationKey) ?? "";
              }
              if (image != null) {
                updateEvent = new RoomWidgetPresentDataUpdateEvent(
                  RoomWidgetPresentDataUpdateEvent.CONTENTS,
                  0,
                  this._name,
                  isOwner,
                  image.data,
                );
              }
              break;
            }
          }
          if (updateEvent != null) {
            updateEvent.classId = presentEvent.classId;
            updateEvent.itemType = presentEvent.itemType;
            updateEvent.productCode = presentEvent.productCode;
            updateEvent.placedItemId = presentEvent.placedItemId;
            updateEvent.placedInRoom = presentEvent.placedInRoom;
            updateEvent.placedItemType = presentEvent.placedItemType;
            this._container.events.dispatchEvent?.(updateEvent);
          }
          break;
        }
      }
  }
  update() {}
};
