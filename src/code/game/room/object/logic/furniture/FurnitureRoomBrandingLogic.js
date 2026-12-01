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
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    if (e instanceof RoomObjectDataUpdateMessage) {
      this.setupImageFromFurnitureData();
    }
    if (e instanceof RoomObjectRoomAdUpdateMessage)
      switch (e.type) {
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
  mouseEvent(e, t) {
    if (!(e == null || t == null || e.type === FlashMouseEvent.MOUSE_MOVE || e.type === FlashMouseEvent.DOUBLE_CLICK)) {
      super.mouseEvent(e, t);
    }
  }
  getAdClickUrl(e) {
    return e.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL);
  }
  setupImageFromFurnitureData() {
    let e = false;
    if (this.object != null) {
      let f = this.object.getModel();
      if (f == null) return e;
      let l = new MapStuffData();
      l.initializeFromRoomObjectModel(f);
      let b = 0;
      if (this.object.getState(0) !== b) {
        this.object.setState(b, 0);
        e = true;
      }
      let _ = this.object.getModelController();
      let u = this.forceImageUrlToUseHttps(l.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_IMAGEURL));
      if (u != null) {
        let I = _.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL);
        if (I == null || this.forceImageUrlToUseHttps(I) !== u) {
          _.setString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL, u, false);
          _.setNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_STATUS, 0, false);
          e = true;
        }
      }
      let p = l.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_CLICKURL);
      if (p != null) {
        let I = _.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL);
        if (I == null || I !== p) {
          _.setString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL, p);
          e = true;
        }
      }
      let m = Number.parseInt(l.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_X) ?? "", 10);
      let v = Number.parseInt(l.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Y) ?? "", 10);
      let w = Number.parseInt(l.getValue(FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Z) ?? "", 10);
      if (!Number.isNaN(m)) {
        e =
          this.updateOffset(
            RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X,
            _.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X),
            m,
          ) || e;
      }
      if (!Number.isNaN(v)) {
        e =
          this.updateOffset(
            RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y,
            _.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y),
            v,
          ) || e;
      }
      if (!Number.isNaN(w)) {
        e =
          this.updateOffset(
            RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z,
            _.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z),
            w,
          ) || e;
      }
    }
    let t = this.object?.getModelController();
    if (this.object == null || t == null) return e;
    let r = t.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL);
    let a = this.getAdClickUrl(t);
    let s = t.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X) | 0;
    let o = t.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y) | 0;
    let d = t.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z) | 0;
    if (r != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_LOAD_IMAGE, this.object, r, a ?? ""),
      );
    }
    let c = `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_IMAGEURL}=${r ?? ""}	`;
    if (this._hasClickUrl) {
      c += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_CLICKURL}=${a ?? ""}	`;
    }
    c += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_X}=${s}	`;
    c += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Y}=${o}	`;
    c += `${FurnitureRoomBrandingLogic.STUFF_DATA_KEY_OFFSET_Z}=${d}	`;
    t.setString(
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
