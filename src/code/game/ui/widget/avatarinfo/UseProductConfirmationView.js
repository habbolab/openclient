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
  open(furnitureId, targetRoomObjectId, requestObjectId) {
    let roomId = this._widget.handler?.roomSession?.roomId ?? 0;
    let roomObject = this._widget.handler?.roomEngine?.getRoomObject(
      roomId,
      furnitureId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject != null) {
      this._furnitureData = this._widget.handler?.getFurniData(roomObject) ?? null;
      this._requestObjectId = roomObject.getId();
    } else {
      this._furnitureData = this._widget.handler?.container?.sessionDataManager?.getFloorItemData(furnitureId) ?? null;
      this._requestObjectId = requestObjectId;
    }
    this._targetRoomObjectId = targetRoomObjectId;
    this._petData = this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(targetRoomObjectId) ?? null;
    if (this._furnitureData == null || this._petData == null) return;
    let productPage = UseProductConfirmationView.PRODUCT_PAGE_UNKNOWN;
    switch (this._furnitureData.category) {
      case FurniCategory.PET_SHAMPOO:
        productPage = UseProductConfirmationView.PRODUCT_PAGE_SHAMPOO;
        break;
      case FurniCategory.PET_CUSTOM_PART:
        productPage = UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART;
        break;
      case FurniCategory.PET_CUSTOM_PART_SHAMPOO:
        productPage = UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART_SHAMPOO;
        break;
      case FurniCategory.PET_SADDLE:
        productPage = UseProductConfirmationView.PRODUCT_PAGE_SADDLE;
        break;
      case FurniCategory.MONSTERPLANT_REVIVAL:
        productPage = UseProductConfirmationView.PRODUCT_PAGE_REVIVE;
        break;
      case FurniCategory.MONSTERPLANT_REBREED:
        productPage = UseProductConfirmationView.PRODUCT_PAGE_REBREED;
        break;
      case FurniCategory.MONSTERPLANT_FERTILIZE:
        productPage = UseProductConfirmationView.PRODUCT_PAGE_FERTILIZE;
        break;
      default:
        break;
    }
    if (productPage !== UseProductConfirmationView.PRODUCT_PAGE_UNKNOWN) {
      this.setWindowContent(productPage);
      this._window?.center();
      if (this._window != null) {
        this._window.visible = true;
      }
    }
  }
  imageReady(callbackId, bitmapData) {
    if (!this.disposed) {
      if (this._previewCallbackId === callbackId) {
        this.updatePreviewImage(bitmapData);
        this._previewCallbackId = 0;
      }
    }
  }
  imageFailed(callbackId) {}
  setWindowContent(productPage) {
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
      let frameAssetName = "use_product_widget_frame_xml";
      switch (productPage) {
        case UseProductConfirmationView.PRODUCT_PAGE_REVIVE:
          frameAssetName = "use_product_widget_frame_monsterplant_xml";
          break;
        case UseProductConfirmationView.PRODUCT_PAGE_REBREED:
          frameAssetName = "use_product_widget_frame_monsterplant_rebreed_xml";
          break;
        case UseProductConfirmationView.PRODUCT_PAGE_FERTILIZE:
          frameAssetName = "use_product_widget_frame_monsterplant_fertilize_xml";
          break;
      }
      let content = this._widget.assets?.getAssetByName(frameAssetName)?.content ?? null;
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
    let window2 = this.createWindow(productPage);
    if (window2 != null) {
      content.addChild(window2);
    }
    window.resizeToFitContent();
    this.addClickListener(UseProductConfirmationView.ELEM_PREVIEW_IMAGE_REGION);
    this.addClickListener(UseProductConfirmationView.ELEM_SAVE_BUTTON);
    this.addClickListener(UseProductConfirmationView.ELEM_CANCEL);
    let previewImage = this.resolvePreviewImage(this._furnitureData) ?? new BitmapData(10, 10);
    this.updatePreviewImage(previewImage);
    this._window.invalidate();
  }
  createWindow(productPage) {
    let assetName = "";
    switch (productPage) {
      case UseProductConfirmationView.PRODUCT_PAGE_SHAMPOO:
        assetName = "use_product_controller_shampoo_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART:
        assetName = "use_product_controller_custom_part_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART_SHAMPOO:
        assetName = "use_product_controller_custom_part_shampoo_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_SADDLE:
        assetName = "use_product_controller_saddle_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_REVIVE:
        assetName = "use_product_controller_revive_monsterplant_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_REBREED:
        assetName = "use_product_controller_rebreed_monsterplant_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_FERTILIZE:
        assetName = "use_product_controller_fertilize_monsterplant_xml";
        break;
      default:
        throw new Error(`Invalid type for Use Product View content creation: ${productPage}`);
    }
    let content = this._widget.assets?.getAssetByName(assetName)?.content ?? null;
    return content != null ? this._widget.windowManager?.buildFromXML(content) : null;
  }
  resolvePreviewImage(furnitureData) {
    if (furnitureData == null || this._petData == null) return null;
    let petFigureData = new PetFigureData(this._petData.figure);
    let customParams = furnitureData.customParams.split(" ");
    let image = null;
    let petImage = null;
    switch (furnitureData.category) {
      case FurniCategory.PET_SHAMPOO: {
        if (customParams.length < 2) break;
        let o = customParams[1] ?? "";
        let petColorsByTag =
          this._widget.handler?.roomEngine?.getPetColorsByTag(Number.parseInt(customParams[0] ?? "-1", 10), o) ?? [];
        let petColor = this._widget.handler?.roomEngine?.getPetColor(
          Number.parseInt(customParams[0] ?? "-1", 10),
          petFigureData.paletteId,
        );
        let f = petFigureData.paletteId;
        for (let l of petColorsByTag)
          if (petColor != null && l.breed === petColor.breed) {
            f = Number.parseInt(l.id, 10);
            break;
          }
        petImage =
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
        if (customParams.length < 4) break;
        let o = (customParams[1] ?? "").split(",");
        let d = (customParams[2] ?? "").split(",");
        let c = (customParams[3] ?? "").split(",");
        let f = [];
        for (let i = 0; i < o.length; i++) {
          let layerId = Number.parseInt(o[i] ?? "-1", 10);
          let customPart = petFigureData.getCustomPart(layerId);
          let paletteId = Number.parseInt(c[i] ?? "-1", 10);
          if (customPart != null) {
            paletteId = customPart.paletteId;
          }
          f.push(new PetCustomPart(layerId, Number.parseInt(d[i] ?? "-1", 10), paletteId));
        }
        petImage =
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
        if (customParams.length < 3) break;
        let o = (customParams[1] ?? "").split(",");
        let d = (customParams[2] ?? "").split(",");
        let c = [];
        for (let i = 0; i < o.length; i++) {
          let l = Number.parseInt(o[i] ?? "-1", 10);
          let partId = petFigureData.getCustomPart(l)?.partId ?? -1;
          c.push(new PetCustomPart(l, partId, Number.parseInt(d[i] ?? "-1", 10)));
        }
        petImage =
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
        if (customParams.length < 4) break;
        let o = (customParams[1] ?? "").split(",");
        let d = (customParams[2] ?? "").split(",");
        let c = (customParams[3] ?? "").split(",");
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
        petImage =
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
        petImage =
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
    if (petImage != null) {
      this._previewCallbackId = petImage.id;
      image = petImage.data;
    }
    return image;
  }
  getRoomUserObject(roomObjectId) {
    let activeRoomId = this._widget.handler?.roomEngine?.activeRoomId ?? 0;
    return (
      this._widget.handler?.roomEngine?.getRoomObject(
        activeRoomId,
        roomObjectId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      ) ?? null
    );
  }
  updatePreviewImage(bitmapData) {
    if (this._window == null || bitmapData == null) return;
    let previewImage = this._window.findChildByName("preview_image");
    if (previewImage == null) return;
    if (previewImage.bitmap == null) {
      previewImage.bitmap = new BitmapData(previewImage.width, previewImage.height, true, 0);
    } else {
      previewImage.bitmap.fillRect(previewImage.bitmap.rect, 0);
    }
    let content = this._widget.assets?.getAssetByName("use_product_preview_bg_png")?.content;
    if (content != null) {
      previewImage.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
    }
    let flashPoint = new FlashPoint(
      (previewImage.width - bitmapData.width) / 2,
      (previewImage.height - bitmapData.height) / 2,
    );
    previewImage.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  addClickListener(elementName) {
    this._window?.findChildByName(elementName)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((event) => {
    switch (event.target?.name) {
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
  selectItemFromRoom(roomObjectId, category) {
    let roomObject = this.findRoomObject(roomObjectId, category);
    if (roomObject != null) {
      let roomId = this._widget.handler?.container?.roomSession?.roomId ?? 0;
      this._widget.handler?.container?.roomEngine?.selectRoomObject(roomId, roomObject.getId(), category);
      return true;
    }
    return false;
  }
  findRoomObject(roomObjectId, category) {
    let roomId = this._widget.handler?.container?.roomSession?.roomId ?? 0;
    return this._widget.handler?.container?.roomEngine?.getRoomObject(roomId, roomObjectId, category) ?? null;
  }
};
