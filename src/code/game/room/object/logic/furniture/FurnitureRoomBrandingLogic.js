var FurnitureRoomBrandingLogic = class FurnitureRoomBrandingLogic extends FurnitureLogic {
  static {
    __name(this, "FurnitureRoomBrandingLogic");
  }
  static STUFF_DATA_KEY_STATE = "state";
  static STUFF_DATA_KEY_IMAGEURL = "imageUrl";
  static STUFF_DATA_KEY_CLICKURL = "clickUrl";
  static STUFF_DATA_KEY_OFFSET_X = "offsetX";
  static STUFF_DATA_KEY_OFFSET_Y = "offsetY";
  static STUFF_DATA_KEY_OFFSET_Z = "offsetZ";
  _disableFurnitureSelection = true;
  _hasClickUrl = false;
  initialize(xml) {
    super.initialize(xml);
    if (this._disableFurnitureSelection) {
      this.object?.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_SELECTION_DISABLE, 1);
    }
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectRoomAdEvent.ROOM_AD_LOAD_IMAGE]);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage) {
      this.setupImageFromFurnitureData();
    }
    if (roomObjectUpdateMessage instanceof RoomObjectRoomAdUpdateMessage)
      switch (roomObjectUpdateMessage.type) {
        case RoomObjectRoomAdUpdateMessage.ROOM_BILLBOARD_IMAGE_LOADED:
          this.object
            ?.getModelController()
            ?.setNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_STATUS, 1, false);
          break;
        case RoomObjectRoomAdUpdateMessage.ROOM_BILLBOARD_LOADING_FAILED:
          this.object?.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_STATUS, -1);
          break;
      }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(
      roomSpriteMouseEvent == null ||
      roomGeometry == null ||
      roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_MOVE ||
      roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK
    )) {
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  getAdClickUrl(roomObjectModelController) {
    return roomObjectModelController.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL);
  }
  setupImageFromFurnitureData() {
    let changed = false;
    if (this.object != null) {
      let model = this.object.getModel();
      if (model == null) return changed;
      let mapStuffData = new MapStuffData();
      mapStuffData.initializeFromRoomObjectModel(model);
      let state = 0;
      if (this.object.getState(0) !== state) {
        this.object.setState(state, 0);
        changed = true;
      }
      let modelController = this.object.getModelController();
      let imageUrl = this.forceImageUrlToUseHttps(
        mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_IMAGEURL),
      );
      if (imageUrl != null) {
        let string = modelController.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL);
        if (string == null || this.forceImageUrlToUseHttps(string) !== imageUrl) {
          modelController.setString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL, imageUrl, false);
          modelController.setNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_STATUS, 0, false);
          changed = true;
        }
      }
      let value = mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_CLICKURL);
      if (value != null) {
        let string = modelController.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL);
        if (string == null || string !== value) {
          modelController.setString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL, value);
          changed = true;
        }
      }
      let parsedOffsetX = Number.parseInt(
        mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_X) ?? "",
        10,
      );
      let parsedOffsetY = Number.parseInt(
        mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Y) ?? "",
        10,
      );
      let parsedOffsetZ = Number.parseInt(
        mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Z) ?? "",
        10,
      );
      if (!Number.isNaN(parsedOffsetX)) {
        changed =
          this.updateOffset(
            RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X,
            modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X),
            parsedOffsetX,
          ) || changed;
      }
      if (!Number.isNaN(parsedOffsetY)) {
        changed =
          this.updateOffset(
            RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y,
            modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y),
            parsedOffsetY,
          ) || changed;
      }
      if (!Number.isNaN(parsedOffsetZ)) {
        changed =
          this.updateOffset(
            RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z,
            modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z),
            parsedOffsetZ,
          ) || changed;
      }
    }
    let modelController = this.object?.getModelController();
    if (this.object == null || modelController == null) return changed;
    let string = modelController.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL);
    let adClickUrl = this.getAdClickUrl(modelController);
    let offsetX = modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X) | 0;
    let offsetY = modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y) | 0;
    let offsetZ = modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z) | 0;
    if (string != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_LOAD_IMAGE, this.object, string, adClickUrl ?? ""),
      );
    }
    let brandingOptions = `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_IMAGEURL}=${string ?? ""}	`;
    if (this._hasClickUrl) {
      brandingOptions += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_CLICKURL}=${adClickUrl ?? ""}	`;
    }
    brandingOptions += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_X}=${offsetX}	`;
    brandingOptions += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Y}=${offsetY}	`;
    brandingOptions += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Z}=${offsetZ}	`;
    modelController.setString(
      RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM,
      RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_BRANDING_OPTIONS + brandingOptions,
    );
    return changed;
  }
  forceImageUrlToUseHttps(imageUrl) {
    return imageUrl != null ? imageUrl.replace("http:", "https:") : null;
  }
  updateOffset(key, currentOffset, newOffset) {
    return this.object != null && !Number.isNaN(newOffset) && currentOffset !== newOffset
      ? (this.object.getModelController().setNumber(key, newOffset), true)
      : false;
  }
};
