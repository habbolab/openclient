var BreedPetView = class BreedPetView extends AvatarContextInfoButtonView {
  static {
    __name(this, "BreedPetView");
  }
  static MODE_NORMAL = 0;
  _mode = BreedPetView.MODE_NORMAL;
  _useProductItem = null;
  _canBreed = false;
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
  static setup(breedPetView, userId, userName, roomIndex, userType, useProductItem = false, canBreed = false) {
    breedPetView._useProductItem = useProductItem instanceof UseProductItem ? useProductItem : null;
    breedPetView._canBreed = canBreed;
    AvatarContextInfoButtonView.setup(breedPetView, userId, userName, roomIndex, userType, false);
  }
  resolveMode() {
    this._mode = BreedPetView.MODE_NORMAL;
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
      let content = widget.assets.getAssetByName("breed_pet_menu")?.content ?? null;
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
      if (this._mode === BreedPetView.MODE_NORMAL && this._canBreed) {
        this.showButton("breed");
      }
      this._buttons.autoArrangeItems = true;
      this._buttons.visible = true;
    }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false) return;
    let shouldRemoveViews = false;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button") {
        shouldRemoveViews = true;
        if (windowModel.parent?.name === "breed") {
          this.widget?.showBreedMonsterPlantsConfirmationView(
            this._useProductItem?.requestRoomObjectId ?? 0,
            this._useProductItem?.targetRoomObjectId ?? 0,
            false,
          );
        }
      }
    } else {
      super.buttonEventProc(windowEvent, windowModel);
    }
    if (shouldRemoveViews) {
      this.widget?.removeBreedPetViews();
    }
  }
  get widget() {
    return this._widget;
  }
};
