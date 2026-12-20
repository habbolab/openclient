var PurchasableClothingConfirmationView = class PurchasableClothingConfirmationView {
  constructor(widget) {
    this._widget = widget;
    this._windowManager = widget?.windowManager ?? null;
    this._assets = widget?.assets ?? null;
  }
  static {
    __name(this, "PurchasableClothingConfirmationView");
  }
  static PRODUCT_PAGE_UKNOWN = -1;
  static PRODUCT_PAGE_CLOTHING = 0;
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_SAVE_BUTTON = "save_button";
  static ELEM_CANCEL = "cancel_text";
  static ELEM_OK_BUTTON = "ok_button";
  static ELEM_AVATAR_PREVIEW = "avatar_preview";
  _window = null;
  _previewerDisposed = false;
  _requestObjectId = -1;
  _furnitureData = null;
  _newFigureString = "";
  _windowManager;
  _assets;
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    this._previewerDisposed = true;
  }
  open(objectId) {
    let roomId = this._widget?.handler.roomSession?.roomId ?? 0;
    let roomObject = this._widget?.handler.roomEngine?.getRoomObject(
      roomId,
      objectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject == null) return;
    this._furnitureData = this._widget?.handler.getFurniData(roomObject) ?? null;
    this._requestObjectId = roomObject.getId();
    let productPage = PurchasableClothingConfirmationView.PRODUCT_PAGE_UKNOWN;
    let figureSetIds = [];
    switch (this._furnitureData?.category) {
      case FurniCategory.FIGURE_PURCHASABLE_SET: {
        productPage = PurchasableClothingConfirmationView.PRODUCT_PAGE_CLOTHING;
        let customParamParts = this._furnitureData.customParams.split(",");
        for (let figureSetIdString of customParamParts) {
          let figureSetId = Number.parseInt(figureSetIdString, 10);
          if (
            this._widget?.handler.container?.avatarRenderManager_?.isValidFigureSetForGender(
              figureSetId,
              this._widget.handler.container.sessionDataManager?.gender ?? "",
            )
          ) {
            figureSetIds.push(figureSetId);
          }
        }
        break;
      }
      default:
        break;
    }
    this._newFigureString =
      this._widget?.handler.container?.avatarRenderManager_?.getFigureStringWithFigureIds(
        this._widget.handler.container.sessionDataManager?.figure ?? "",
        this._widget.handler.container.sessionDataManager?.gender ?? "",
        figureSetIds,
      ) ?? "";
    if (this._widget?.handler.container?.inventory?.hasBoundFigureSetFurniture(this._furnitureData?.className ?? "")) {
      this._widget.handler.container.connection?.send(
        new UpdateFigureDataMessageComposer(
          this._newFigureString,
          this._widget.handler.container.sessionDataManager?.gender ?? "",
        ),
      );
      return;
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
  setWindowContent(productPage) {
    if (this._widget == null || this._windowManager == null || this._assets == null || this._furnitureData == null)
      return;
    this._widget.localizations?.registerParameter(
      "useproduct.widget.title.bind_clothing",
      "name",
      this._furnitureData.localizedName,
    );
    if (this._window == null) {
      let content = this._assets.getAssetByName("use_product_widget_frame_plant_seed_xml")?.content;
      if (content == null) return;
      this._window = this._windowManager.buildFromXML(content);
      this.addClickListener(PurchasableClothingConfirmationView.ELEM_CLOSE_BUTTON);
      this._window?.center();
    }
    if (this._window != null) {
      this._window.caption = "${useproduct.widget.title.bind_clothing}";
    }
    this._widget.localizations?.registerParameter(
      "useproduct.widget.text.bind_clothing",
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
      case PurchasableClothingConfirmationView.PRODUCT_PAGE_CLOTHING:
        this.addClickListener(PurchasableClothingConfirmationView.ELEM_SAVE_BUTTON);
        this.addClickListener(PurchasableClothingConfirmationView.ELEM_CANCEL);
        break;
      default:
        throw new Error(`Invalid type for use product confirmation content apply: ${productPage}`);
    }
    this.refreshAvatar();
    this._window?.invalidate();
  }
  createWindow(productPage) {
    let assetName = null;
    switch (productPage) {
      case PurchasableClothingConfirmationView.PRODUCT_PAGE_CLOTHING:
        assetName = "use_product_controller_purchasable_clothing_xml";
        break;
      default:
        throw new Error(`Invalid type for view content creation: ${productPage}`);
    }
    let content = this._assets?.getAssetByName(assetName)?.content;
    return content == null ? null : this._windowManager?.buildFromXML(content);
  }
  refreshAvatar() {
    let widget = this._window?.findChildByName(PurchasableClothingConfirmationView.ELEM_AVATAR_PREVIEW)?.widget;
    if (widget != null) {
      widget.figure = this._newFigureString;
    }
  }
  addClickListener(elementName) {
    this._window?.findChildByName(elementName)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((event) => {
    switch (event.target?.name) {
      case PurchasableClothingConfirmationView.ELEM_CLOSE_BUTTON:
      case PurchasableClothingConfirmationView.ELEM_CANCEL:
      case PurchasableClothingConfirmationView.ELEM_OK_BUTTON:
        this.close();
        break;
      case PurchasableClothingConfirmationView.ELEM_SAVE_BUTTON:
        this._widget?.handler.redeemPurchasableClothing(
          this._requestObjectId,
          this._furnitureData?.className ?? "",
          this._newFigureString,
          this._widget?.handler.container?.sessionDataManager?.gender ?? "",
        );
        this.close();
        break;
    }
  }, "onMouseClick");
};
