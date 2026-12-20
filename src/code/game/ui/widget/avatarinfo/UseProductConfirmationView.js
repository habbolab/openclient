var UseProductConfirmationView = class UseProductConfirmationView {
  constructor(widget) {
    this._widget = widget;
  }
  static {
    __name(this, "UseProductConfirmationView");
  }
  static PRODUCT_PAGE_UNKNOWN = -1;
  static PRODUCT_PAGE_SHAMPOO = 0;
  static PRODUCT_PAGE_CUSTOM_PART = 1;
  static PRODUCT_PAGE_CUSTOM_PART_SHAMPOO = 2;
  static PRODUCT_PAGE_SADDLE = 3;
  static PRODUCT_PAGE_REVIVE = 4;
  static PRODUCT_PAGE_REBREED = 5;
  static PRODUCT_PAGE_FERTILIZE = 6;
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_SAVE_BUTTON = "save_button";
  static ELEM_CANCEL = "cancel_text";
  static ELEM_OK_BUTTON = "ok_button";
  static ELEM_PREVIEW_IMAGE_REGION = "preview_image_region";
  _window = null;
  _previewerDisposed = false;
  _requestObjectId = -1;
  _targetRoomObjectId = -1;
  _previewCallbackId = 0;
  _furnitureData = null;
  _petData = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get requestObjectId() {
    return this._requestObjectId;
  }
  get targetRoomObjectId() {
    return this._targetRoomObjectId;
  }
  dispose() {
    if (!this.disposed) {
      this._window?.dispose();
      this._window = null;
      this._furnitureData = null;
      this._petData = null;
      this._previewerDisposed = true;
    }
  }
  open(e, targetRoomObjectId, requestObjectId) {
    let roomId = this._widget.handler?.roomSession?.roomId ?? 0;
    let roomObject = this._widget.handler?.roomEngine?.getRoomObject(
      roomId,
      e,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject != null) {
      this._furnitureData = this._widget.handler?.getFurniData(roomObject) ?? null;
      this._requestObjectId = roomObject.getId();
    } else {
      this._furnitureData = this._widget.handler?.container?.sessionDataManager?.getFloorItemData(e) ?? null;
      this._requestObjectId = requestObjectId;
    }
    this._targetRoomObjectId = targetRoomObjectId;
    this._petData = this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(targetRoomObjectId) ?? null;
    if (this._furnitureData == null || this._petData == null) return;
    let o = UseProductConfirmationView.PRODUCT_PAGE_UNKNOWN;
    switch (this._furnitureData.category) {
      case FurniCategory.PET_SHAMPOO:
        o = UseProductConfirmationView.PRODUCT_PAGE_SHAMPOO;
        break;
      case FurniCategory.PET_CUSTOM_PART:
        o = UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART;
        break;
      case FurniCategory.PET_CUSTOM_PART_SHAMPOO:
        o = UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART_SHAMPOO;
        break;
      case FurniCategory.PET_SADDLE:
        o = UseProductConfirmationView.PRODUCT_PAGE_SADDLE;
        break;
      case FurniCategory.MONSTERPLANT_REVIVAL:
        o = UseProductConfirmationView.PRODUCT_PAGE_REVIVE;
        break;
      case FurniCategory.MONSTERPLANT_REBREED:
        o = UseProductConfirmationView.PRODUCT_PAGE_REBREED;
        break;
      case FurniCategory.MONSTERPLANT_FERTILIZE:
        o = UseProductConfirmationView.PRODUCT_PAGE_FERTILIZE;
        break;
      default:
        break;
    }
    if (o !== UseProductConfirmationView.PRODUCT_PAGE_UNKNOWN) {
      this.setWindowContent(o);
      this._window?.center();
      if (this._window != null) {
        this._window.visible = true;
      }
    }
  }
  imageReady(e, bitmapData) {
    if (!this.disposed) {
      if (this._previewCallbackId === e) {
        this.updatePreviewImage(bitmapData);
        this._previewCallbackId = 0;
      }
    }
  }
  imageFailed(e) {}
  setWindowContent(e) {
    if (this._furnitureData == null || this._petData == null) return;
    this._widget.localization?.registerParameter("useproduct.widget.title", "name", this._petData.name);
    this._widget.localization?.registerParameter("useproduct.widget.title.monsterplant", "name", this._petData.name);
    this._widget.localization?.registerParameter(
      "useproduct.widget.title.monsterplant_rebreed",
      "name",
      this._petData.name,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.title.monsterplant_fertilize",
      "name",
      this._petData.name,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.monsterplant.plant.name",
      "name",
      this._petData.name,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.monsterplant.plant.raritylevel",
      "level",
      String(this._petData.rarityLevel),
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.monsterplant.plant.description",
      "name",
      this._petData.ownerName,
    );
    if (this._window == null) {
      let o = "use_product_widget_frame_xml";
      switch (e) {
        case UseProductConfirmationView.PRODUCT_PAGE_REVIVE:
          o = "use_product_widget_frame_monsterplant_xml";
          break;
        case UseProductConfirmationView.PRODUCT_PAGE_REBREED:
          o = "use_product_widget_frame_monsterplant_rebreed_xml";
          break;
        case UseProductConfirmationView.PRODUCT_PAGE_FERTILIZE:
          o = "use_product_widget_frame_monsterplant_fertilize_xml";
          break;
      }
      let content = this._widget.assets?.getAssetByName(o)?.content ?? null;
      this._window = content != null ? this._widget.windowManager?.buildFromXML(content) : null;
      this.addClickListener(UseProductConfirmationView.ELEM_CLOSE_BUTTON);
    }
    if (this._window == null) return;
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.saddle",
      "productName",
      this._furnitureData.localizedName,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.custompart",
      "productName",
      this._furnitureData.localizedName,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.custompartshampoo",
      "productName",
      this._furnitureData.localizedName,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.shampoo",
      "productName",
      this._furnitureData.localizedName,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.revive_monsterplant",
      "productName",
      this._furnitureData.localizedName,
    );
    let window = this._window;
    let content = window.content;
    if (content == null) return;
    for (; content.numChildren > 0;) content.removeChildAt(0);
    let window2 = this.createWindow(e);
    if (window2 != null) {
      content.addChild(window2);
    }
    window.resizeToFitContent();
    this.addClickListener(UseProductConfirmationView.ELEM_PREVIEW_IMAGE_REGION);
    this.addClickListener(UseProductConfirmationView.ELEM_SAVE_BUTTON);
    this.addClickListener(UseProductConfirmationView.ELEM_CANCEL);
    let s = this.resolvePreviewImage(this._furnitureData) ?? new BitmapData(10, 10);
    this.updatePreviewImage(s);
    this._window.invalidate();
  }
  createWindow(e) {
    let t = "";
    switch (e) {
      case UseProductConfirmationView.PRODUCT_PAGE_SHAMPOO:
        t = "use_product_controller_shampoo_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART:
        t = "use_product_controller_custom_part_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART_SHAMPOO:
        t = "use_product_controller_custom_part_shampoo_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_SADDLE:
        t = "use_product_controller_saddle_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_REVIVE:
        t = "use_product_controller_revive_monsterplant_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_REBREED:
        t = "use_product_controller_rebreed_monsterplant_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_FERTILIZE:
        t = "use_product_controller_fertilize_monsterplant_xml";
        break;
      default:
        throw new Error(`Invalid type for Use Product View content creation: ${e}`);
    }
    let content = this._widget.assets?.getAssetByName(t)?.content ?? null;
    return content != null ? this._widget.windowManager?.buildFromXML(content) : null;
  }
  resolvePreviewImage(furnitureData) {
    if (furnitureData == null || this._petData == null) return null;
    let petFigureData = new PetFigureData(this._petData.figure);
    let r = furnitureData.customParams.split(" ");
    let a = null;
    let s = null;
    switch (furnitureData.category) {
      case FurniCategory.PET_SHAMPOO: {
        if (r.length < 2) break;
        let o = r[1] ?? "";
        let petColorsByTag =
          this._widget.handler?.roomEngine?.getPetColorsByTag(Number.parseInt(r[0] ?? "-1", 10), o) ?? [];
        let petColor = this._widget.handler?.roomEngine?.getPetColor(
          Number.parseInt(r[0] ?? "-1", 10),
          petFigureData.paletteId,
        );
        let f = petFigureData.paletteId;
        for (let l of petColorsByTag)
          if (petColor != null && l.breed === petColor.breed) {
            f = Number.parseInt(l.id, 10);
            break;
          }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            petFigureData.typeId,
            f,
            petFigureData.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            petFigureData.customParts,
          ) ?? null;
        break;
      }
      case FurniCategory.PET_CUSTOM_PART: {
        if (r.length < 4) break;
        let o = (r[1] ?? "").split(",");
        let d = (r[2] ?? "").split(",");
        let c = (r[3] ?? "").split(",");
        let f = [];
        for (let i = 0; i < o.length; i++) {
          let b = Number.parseInt(o[i] ?? "-1", 10);
          let customPart = petFigureData.getCustomPart(b);
          let u = Number.parseInt(c[i] ?? "-1", 10);
          if (customPart != null) {
            u = customPart.paletteId;
          }
          f.push(new PetCustomPart(b, Number.parseInt(d[i] ?? "-1", 10), u));
        }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            petFigureData.typeId,
            petFigureData.paletteId,
            petFigureData.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            f,
          ) ?? null;
        break;
      }
      case FurniCategory.PET_CUSTOM_PART_SHAMPOO: {
        if (r.length < 3) break;
        let o = (r[1] ?? "").split(",");
        let d = (r[2] ?? "").split(",");
        let c = [];
        for (let i = 0; i < o.length; i++) {
          let l = Number.parseInt(o[i] ?? "-1", 10);
          let partId = petFigureData.getCustomPart(l)?.partId ?? -1;
          c.push(new PetCustomPart(l, partId, Number.parseInt(d[i] ?? "-1", 10)));
        }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            petFigureData.typeId,
            petFigureData.paletteId,
            petFigureData.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            c,
          ) ?? null;
        break;
      }
      case FurniCategory.PET_SADDLE: {
        if (r.length < 4) break;
        let o = (r[1] ?? "").split(",");
        let d = (r[2] ?? "").split(",");
        let c = (r[3] ?? "").split(",");
        let f = [];
        for (let i = 0; i < o.length; i++)
          f.push(
            new PetCustomPart(
              Number.parseInt(o[i] ?? "-1", 10),
              Number.parseInt(d[i] ?? "-1", 10),
              Number.parseInt(c[i] ?? "-1", 10),
            ),
          );
        for (let l of petFigureData.customParts)
          if (o.indexOf(String(l.layerId)) === -1) {
            f.push(l);
          }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            petFigureData.typeId,
            petFigureData.paletteId,
            petFigureData.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            f,
          ) ?? null;
        break;
      }
      case FurniCategory.MONSTERPLANT_REBREED:
      case FurniCategory.MONSTERPLANT_REVIVAL:
      case FurniCategory.MONSTERPLANT_FERTILIZE: {
        let o = "rip";
        let roomUserObject = this.getRoomUserObject(this._petData.roomObjectId);
        if (
          roomUserObject != null &&
          ((o = roomUserObject.getModel()?.getString(RoomObjectVariableEnum.AVATAR_POSTURE) ?? o), o === "rip")
        ) {
          let petLevel = this._petData.petLevel;
          o = petLevel < 7 ? `grw${petLevel}` : "std";
        }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            petFigureData.typeId,
            petFigureData.paletteId,
            petFigureData.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            petFigureData.customParts,
            o,
          ) ?? null;
        break;
      }
      default:
        break;
    }
    if (s != null) {
      this._previewCallbackId = s.id;
      a = s.data;
    }
    return a;
  }
  getRoomUserObject(e) {
    let activeRoomId = this._widget.handler?.roomEngine?.activeRoomId ?? 0;
    return (
      this._widget.handler?.roomEngine?.getRoomObject(activeRoomId, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
      null
    );
  }
  updatePreviewImage(bitmapData) {
    if (this._window == null || bitmapData == null) return;
    let childByName = this._window.findChildByName("preview_image");
    if (childByName == null) return;
    if (childByName.bitmap == null) {
      childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
    } else {
      childByName.bitmap.fillRect(childByName.bitmap.rect, 0);
    }
    let content = this._widget.assets?.getAssetByName("use_product_preview_bg_png")?.content;
    if (content != null) {
      childByName.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
    }
    let flashPoint = new FlashPoint(
      (childByName.width - bitmapData.width) / 2,
      (childByName.height - bitmapData.height) / 2,
    );
    childByName.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  addClickListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((e) => {
    switch (e.target?.name) {
      case UseProductConfirmationView.ELEM_PREVIEW_IMAGE_REGION:
        if (this._petData != null) {
          this.selectItemFromRoom(this._petData.roomObjectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
        }
        break;
      case UseProductConfirmationView.ELEM_CLOSE_BUTTON:
      case UseProductConfirmationView.ELEM_CANCEL:
      case UseProductConfirmationView.ELEM_OK_BUTTON:
        this.close();
        break;
      case UseProductConfirmationView.ELEM_SAVE_BUTTON:
        if (this._petData != null) {
          this._widget.messageListener?.processWidgetMessage(
            new RoomWidgetUseProductMessage(
              RoomWidgetUseProductMessage.PET_PRODUCT,
              this._requestObjectId,
              this._petData.webID,
            ),
          );
        }
        this.close();
        break;
    }
  }, "onMouseClick");
  selectItemFromRoom(e, t) {
    let roomObject = this.findRoomObject(e, t);
    if (roomObject != null) {
      let roomId = this._widget.handler?.container?.roomSession?.roomId ?? 0;
      this._widget.handler?.container?.roomEngine?.selectRoomObject(roomId, roomObject.getId(), t);
      return true;
    }
    return false;
  }
  findRoomObject(e, t) {
    let roomId = this._widget.handler?.container?.roomSession?.roomId ?? 0;
    return this._widget.handler?.container?.roomEngine?.getRoomObject(roomId, e, t) ?? null;
  }
};
