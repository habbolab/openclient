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
  open(e) {
    let roomId = this._widget?.handler.roomSession?.roomId ?? 0;
    let roomObject = this._widget?.handler.roomEngine?.getRoomObject(
      roomId,
      e,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject != null) {
      this._furnitureData = this._widget?.handler.getFurniData(roomObject) ?? null;
      this._requestObjectId = roomObject.getId();
    }
    let a = MonsterPlantSeedConfirmationView.PRODUCT_PAGE_UKNOWN;
    switch (this._furnitureData?.category) {
      case FurniCategory.MONSTERPLANT_SEED:
        a = MonsterPlantSeedConfirmationView.PRODUCT_PAGE_SEED;
        break;
      default:
        break;
    }
    this.setWindowContent(a);
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  imageReady(e, bitmapData) {
    if (!this.disposed && this._previewCallbackId === e) {
      this.updatePreviewImage(bitmapData);
      this._previewCallbackId = 0;
    }
  }
  imageFailed(e) {}
  setWindowContent(e) {
    if (this._widget == null || this._windowManager == null || this._assets == null || this._furnitureData == null)
      return;
    let t = new BitmapData(10, 10);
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
      let window2 = this.createWindow(e);
      if (window2 != null) {
        window.content.addChild(window2);
      }
    }
    switch (e) {
      case MonsterPlantSeedConfirmationView.PRODUCT_PAGE_SEED:
        this.addClickListener(MonsterPlantSeedConfirmationView.ELEM_SAVE_BUTTON);
        this.addClickListener(MonsterPlantSeedConfirmationView.ELEM_CANCEL);
        t = this.resolvePreviewImage(this._furnitureData) ?? t;
        break;
      default:
        throw new Error(`Invalid type for use product confirmation content apply: ${e}`);
    }
    this.updatePreviewImage(t);
    this._window?.invalidate();
  }
  createWindow(e) {
    let t = null;
    switch (e) {
      case MonsterPlantSeedConfirmationView.PRODUCT_PAGE_SEED:
        t = "use_product_controller_plant_seed_xml";
        break;
      default:
        throw new Error(`Invalid type for view content creation: ${e}`);
    }
    let content = this._assets?.getAssetByName(t)?.content;
    return content == null ? null : this._windowManager?.buildFromXML(content);
  }
  resolvePreviewImage(furnitureData) {
    let t = null;
    switch (furnitureData.category) {
      case FurniCategory.MONSTERPLANT_SEED:
        t =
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
    return t != null ? ((this._previewCallbackId = t.id), t.data) : null;
  }
  updatePreviewImage(bitmapData) {
    if (!(this._window == null || bitmapData == null)) {
      this.setPreviewImage("preview_image_bg");
      this.setPreviewImage("preview_image");
    }
  }
  setPreviewImage(e) {
    if (this._window == null || this._assets == null) return;
    let childByName = this._window.findChildByName(e);
    if (childByName == null) return;
    let assetByName = this._assets.getAssetByName(childByName.bitmapAssetName);
    if (assetByName != null) {
      childByName.disposesBitmap = false;
      childByName.bitmap = assetByName.content;
    }
  }
  addClickListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((e) => {
    switch (e.target?.name) {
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
