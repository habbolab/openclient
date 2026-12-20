var MonsterPlantSeedConfirmationView = class MonsterPlantSeedConfirmationView {
  constructor(widget) {
    this._widget = widget;
    this._windowManager = widget?.windowManager ?? null;
    this._assets = widget?.assets ?? null;
  }
  static {
    __name(this, "MonsterPlantSeedConfirmationView");
  }
  static PRODUCT_PAGE_UKNOWN = -1;
  static PRODUCT_PAGE_SEED = 0;
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_SAVE_BUTTON = "save_button";
  static ELEM_CANCEL = "cancel_text";
  static ELEM_OK_BUTTON = "ok_button";
  _window = null;
  _previewerDisposed = false;
  _requestObjectId = -1;
  _previewCallbackId = 0;
  _furnitureData = null;
  _windowManager;
  _assets;
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    if (!this.disposed) {
      this._previewerDisposed = true;
      this._window?.dispose();
      this._window = null;
      this._furnitureData = null;
      this._assets = null;
      this._windowManager = null;
      this._widget = null;
    }
  }
  open(objectId) {
    let roomId = this._widget?.handler.roomSession?.roomId ?? 0;
    let roomObject = this._widget?.handler.roomEngine?.getRoomObject(
      roomId,
      objectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject != null) {
      this._furnitureData = this._widget?.handler.getFurniData(roomObject) ?? null;
      this._requestObjectId = roomObject.getId();
    }
    let productPage = MonsterPlantSeedConfirmationView.PRODUCT_PAGE_UKNOWN;
    switch (this._furnitureData?.category) {
      case FurniCategory.MONSTERPLANT_SEED:
        productPage = MonsterPlantSeedConfirmationView.PRODUCT_PAGE_SEED;
        break;
      default:
        break;
    }
    this.setWindowContent(productPage);
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  imageReady(callbackId, bitmapData) {
    if (!this.disposed && this._previewCallbackId === callbackId) {
      this.updatePreviewImage(bitmapData);
      this._previewCallbackId = 0;
    }
  }
  imageFailed(callbackId) {}
  setWindowContent(productPage) {
    if (this._widget == null || this._windowManager == null || this._assets == null || this._furnitureData == null)
      return;
    let previewImage = new BitmapData(10, 10);
    this._widget.localizations?.registerParameter(
      "useproduct.widget.title.plant_seed",
      "name",
      this._furnitureData.localizedName,
    );
    if (this._window == null) {
      let content = this._assets.getAssetByName("use_product_widget_frame_plant_seed_xml")?.content;
      if (content == null) return;
      this._window = this._windowManager.buildFromXML(content);
      this.addClickListener(MonsterPlantSeedConfirmationView.ELEM_CLOSE_BUTTON);
      this._window?.center();
    }
    this._widget.localizations?.registerParameter(
      "useproduct.widget.text.plant_seed",
      "productName",
      this._furnitureData.localizedName,
    );
    let window = this._window;
    if (window?.content != null) {
      if (window.content.numChildren > 0) {
        window.content.removeChildAt(0);
      }
      let pageWindow = this.createWindow(productPage);
      if (pageWindow != null) {
        window.content.addChild(pageWindow);
      }
    }
    switch (productPage) {
      case MonsterPlantSeedConfirmationView.PRODUCT_PAGE_SEED:
        this.addClickListener(MonsterPlantSeedConfirmationView.ELEM_SAVE_BUTTON);
        this.addClickListener(MonsterPlantSeedConfirmationView.ELEM_CANCEL);
        previewImage = this.resolvePreviewImage(this._furnitureData) ?? previewImage;
        break;
      default:
        throw new Error(`Invalid type for use product confirmation content apply: ${productPage}`);
    }
    this.updatePreviewImage(previewImage);
    this._window?.invalidate();
  }
  createWindow(productPage) {
    let assetName = null;
    switch (productPage) {
      case MonsterPlantSeedConfirmationView.PRODUCT_PAGE_SEED:
        assetName = "use_product_controller_plant_seed_xml";
        break;
      default:
        throw new Error(`Invalid type for view content creation: ${productPage}`);
    }
    let content = this._assets?.getAssetByName(assetName)?.content;
    return content == null ? null : this._windowManager?.buildFromXML(content);
  }
  resolvePreviewImage(furnitureData) {
    let imageResult = null;
    switch (furnitureData.category) {
      case FurniCategory.MONSTERPLANT_SEED:
        imageResult =
          this._widget?.handler.roomEngine?.getFurnitureImage(
            this._furnitureData?.id ?? 0,
            new Vector3d(90, 0, 0),
            64,
            this,
            0,
            "",
            -1,
            -1,
            null,
          ) ?? null;
        break;
      default:
        break;
    }
    return imageResult != null ? ((this._previewCallbackId = imageResult.id), imageResult.data) : null;
  }
  updatePreviewImage(bitmapData) {
    if (!(this._window == null || bitmapData == null)) {
      this.setPreviewImage("preview_image_bg");
      this.setPreviewImage("preview_image");
    }
  }
  setPreviewImage(elementName) {
    if (this._window == null || this._assets == null) return;
    let previewImage = this._window.findChildByName(elementName);
    if (previewImage == null) return;
    let previewAsset = this._assets.getAssetByName(previewImage.bitmapAssetName);
    if (previewAsset != null) {
      previewImage.disposesBitmap = false;
      previewImage.bitmap = previewAsset.content;
    }
  }
  addClickListener(elementName) {
    this._window?.findChildByName(elementName)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((event) => {
    switch (event.target?.name) {
      case MonsterPlantSeedConfirmationView.ELEM_CLOSE_BUTTON:
      case MonsterPlantSeedConfirmationView.ELEM_CANCEL:
      case MonsterPlantSeedConfirmationView.ELEM_OK_BUTTON:
        this.close();
        break;
      case MonsterPlantSeedConfirmationView.ELEM_SAVE_BUTTON:
        this._widget?.messageListener?.processWidgetMessage(
          new RoomWidgetUseProductMessage(RoomWidgetUseProductMessage.MONSTERPLANT_SEED, this._requestObjectId),
        );
        this.close();
        break;
    }
  }, "onMouseClick");
};
