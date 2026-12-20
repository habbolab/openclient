var UseProductView = class UseProductView extends AvatarContextInfoButtonView {
  static {
    __name(this, "UseProductView");
  }
  static MODE_NORMAL = 0;
  static MODE_SHAMPOO = 1;
  static MODE_CUSTOM_PART = 2;
  static MODE_CUSTOM_PART_SHAMPOO = 3;
  static MODE_SADDLE = 4;
  static MODE_REVIVE = 5;
  static MODE_REBREED = 6;
  static MODE_FERTILIZE = 7;
  _mode = UseProductView.MODE_NORMAL;
  _useProductItem = null;
  get objectId() {
    return this._useProductItem?.id ?? 0;
  }
  get requestRoomObjectId() {
    return this._useProductItem?.requestRoomObjectId ?? 0;
  }
  constructor(avatarInfoWidget) {
    super(avatarInfoWidget);
    this._fadeAfterDelay = false;
  }
  dispose() {
    if (this._window != null) {
      this._window.removeEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
      this._window.removeEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
    }
    this._useProductItem?.dispose();
    this._useProductItem = null;
    super.dispose();
  }
  static setup(useProductView, userId, userName, roomIndex, userType, useProductItem = false) {
    useProductView._useProductItem = useProductItem instanceof UseProductItem ? useProductItem : null;
    AvatarContextInfoButtonView.setup(useProductView, userId, userName, roomIndex, userType, false);
  }
  resolveMode() {
    let widget = this.widget;
    let roomId = widget?.handler?.roomSession?.roomId ?? 0;
    let requestRoomObjectId = this._useProductItem?.requestRoomObjectId ?? 0;
    let roomObject = widget?.handler?.roomEngine?.getRoomObject(
      roomId,
      requestRoomObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    let furnitureData =
      roomObject != null
        ? (widget?.handler?.getFurniData(roomObject) ?? null)
        : (widget?.handler?.container?.sessionDataManager?.getFloorItemData(requestRoomObjectId) ?? null);
    if (furnitureData != null)
      switch (((this._mode = UseProductView.MODE_NORMAL), furnitureData.category)) {
        case FurniCategory.PET_SHAMPOO:
          this._mode = UseProductView.MODE_SHAMPOO;
          break;
        case FurniCategory.PET_CUSTOM_PART:
          this._mode = UseProductView.MODE_CUSTOM_PART;
          break;
        case FurniCategory.PET_CUSTOM_PART_SHAMPOO:
          this._mode = UseProductView.MODE_CUSTOM_PART_SHAMPOO;
          break;
        case FurniCategory.PET_SADDLE:
          this._mode = UseProductView.MODE_SADDLE;
          break;
        case FurniCategory.MONSTERPLANT_REVIVAL:
          this._mode = UseProductView.MODE_REVIVE;
          break;
        case FurniCategory.MONSTERPLANT_REBREED:
          this._mode = UseProductView.MODE_REBREED;
          break;
        case FurniCategory.MONSTERPLANT_FERTILIZE:
          this._mode = UseProductView.MODE_FERTILIZE;
          break;
      }
  }
  updateWindow() {
    let widget = this.widget;
    if (widget?.assets == null || widget.windowManager == null) return;
    this.resolveMode();
    if (this.isMinimized) {
      this.activeView = this.getMinimizedView();
      return;
    }
    if (this._window == null) {
      let content = widget.assets.getAssetByName("use_product_menu")?.content ?? null;
      this._window = content != null ? widget.windowManager.buildFromXML(content, 0) : null;
      if (this._window == null) return;
      this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
      this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
      this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.CLICK, this.onMinimize);
      this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OVER, this.onMinimizeHover);
      this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OUT, this.onMinimizeHover);
    }
    this._buttons = this._window.findChildByName("buttons");
    if (this._buttons != null) {
      this._buttons.procedure = this.buttonEventProcBound;
    }
    let window = this._window;
    window.findChildByName("name").caption = this._userName;
    window.visible = false;
    this.activeView = window;
    this.updateButtons();
  }
  updateButtons() {
    if (!(this._window == null || this._buttons == null)) {
      this._buttons.autoArrangeItems = false;
      for (let i = 0; i < this._buttons.numListItems; i++) {
        let listItem = this._buttons.getListItemAt(i);
        if (listItem != null) {
          listItem.visible = false;
        }
      }
      switch (this._mode) {
        case UseProductView.MODE_NORMAL:
          this.showButton("use_product");
          break;
        case UseProductView.MODE_SHAMPOO:
          this.showButton("use_product_shampoo");
          break;
        case UseProductView.MODE_CUSTOM_PART:
          this.showButton("use_product_custom_part");
          break;
        case UseProductView.MODE_CUSTOM_PART_SHAMPOO:
          this.showButton("use_product_custom_part_shampoo");
          break;
        case UseProductView.MODE_SADDLE:
          if (this._useProductItem?.replace) {
            this.showButton("replace_product_saddle");
          } else {
            this.showButton("use_product_saddle");
          }
          break;
        case UseProductView.MODE_REVIVE:
          this.showButton("revive_monsterplant");
          break;
        case UseProductView.MODE_REBREED:
          this.showButton("rebreed_monsterplant");
          break;
        case UseProductView.MODE_FERTILIZE:
          this.showButton("fertilize_monsterplant");
          break;
      }
      this._buttons.autoArrangeItems = true;
      this._buttons.visible = true;
    }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false) return;
    let closeView = false;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button")
        switch (((closeView = true), windowModel.parent?.name)) {
          case "use_product":
          case "use_product_shampoo":
          case "use_product_custom_part":
          case "use_product_custom_part_shampoo":
          case "use_product_saddle":
          case "replace_product_saddle":
          case "revive_monsterplant":
          case "rebreed_monsterplant":
          case "fertilize_monsterplant":
            this.widget?.showUseProductConfirmation(
              this._useProductItem?.requestRoomObjectId ?? 0,
              this._useProductItem?.targetRoomObjectId ?? 0,
              this._useProductItem?.requestInventoryStripId ?? -1,
            );
            break;
        }
    } else super.buttonEventProc(windowEvent, windowModel);
    if (closeView) {
      this.widget?.removeUseProductViews();
    }
  }
  get widget() {
    return this._widget;
  }
};
