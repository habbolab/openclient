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
  initialize(e) {
    super.initialize(e);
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
  getAdClickUrl(e) {
    return e.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL);
  }
  setupImageFromFurnitureData() {
    let e = false;
    if (this.object != null) {
      let model = this.object.getModel();
      if (model == null) return e;
      let mapStuffData = new MapStuffData();
      mapStuffData.initializeFromRoomObjectModel(model);
      let b = 0;
      if (this.object.getState(0) !== b) {
        this.object.setState(b, 0);
        e = true;
      }
      let modelController = this.object.getModelController();
      let u = this.forceImageUrlToUseHttps(mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_IMAGEURL));
      if (u != null) {
        let string = modelController.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL);
        if (string == null || this.forceImageUrlToUseHttps(string) !== u) {
          modelController.setString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL, u, false);
          modelController.setNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_STATUS, 0, false);
          e = true;
        }
      }
      let value = mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_CLICKURL);
      if (value != null) {
        let string = modelController.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL);
        if (string == null || string !== value) {
          modelController.setString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL, value);
          e = true;
        }
      }
      let m = Number.parseInt(mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_X) ?? "", 10);
      let v = Number.parseInt(mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Y) ?? "", 10);
      let w = Number.parseInt(mapStuffData.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Z) ?? "", 10);
      if (!Number.isNaN(m)) {
        e =
          this.updateOffset(
            RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X,
            modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X),
            m,
          ) || e;
      }
      if (!Number.isNaN(v)) {
        e =
          this.updateOffset(
            RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y,
            modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y),
            v,
          ) || e;
      }
      if (!Number.isNaN(w)) {
        e =
          this.updateOffset(
            RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z,
            modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z),
            w,
          ) || e;
      }
    }
    let modelController = this.object?.getModelController();
    if (this.object == null || modelController == null) return e;
    let string = modelController.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL);
    let adClickUrl = this.getAdClickUrl(modelController);
    let s = modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X) | 0;
    let o = modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y) | 0;
    let d = modelController.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z) | 0;
    if (string != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_LOAD_IMAGE, this.object, string, adClickUrl ?? ""),
      );
    }
    let c = `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_IMAGEURL}=${string ?? ""}	`;
    if (this._hasClickUrl) {
      c += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_CLICKURL}=${adClickUrl ?? ""}	`;
    }
    c += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_X}=${s}	`;
    c += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Y}=${o}	`;
    c += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Z}=${d}	`;
    modelController.setString(
      RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM,
      RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_BRANDING_OPTIONS + c,
    );
    return e;
  }
  forceImageUrlToUseHttps(e) {
    return e != null ? e.replace("http:", "https:") : null;
  }
  updateOffset(e, t, r) {
    return this.object != null && !Number.isNaN(r) && t !== r
      ? (this.object.getModelController().setNumber(e, r), true)
      : false;
  }
};
