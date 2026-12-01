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
  constructor(e) {
    super(e);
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
  static setup(e, t, r, a, s, o = false, d = false) {
    e._useProductItem = o instanceof UseProductItem ? o : null;
    e._canBreed = d;
    AvatarContextInfoButtonView.setup(e, t, r, a, s, false);
  }
  resolveMode() {
    this._mode = BreedPetView.MODE_NORMAL;
  }
  updateWindow() {
    let e = this.widget;
    if (e?.assets == null || e.windowManager == null) return;
    this.resolveMode();
    if (this.isMinimized) {
      this.activeView = this.getMinimizedView();
      return;
    }
    if (this._window == null) {
      let r = e.assets.getAssetByName("breed_pet_menu")?.content ?? null;
      this._window = r != null ? e.windowManager.buildFromXML(r, 0) : null;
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
    let t = this._window;
    t.findChildByName("name").caption = this._userName;
    t.visible = false;
    this.activeView = t;
    this.updateButtons();
  }
  updateButtons() {
    if (!(this._window == null || this._buttons == null)) {
      this._buttons.autoArrangeItems = false;
      for (let e = 0; e < this._buttons.numListItems; e++) {
        let t = this._buttons.getListItemAt(e);
        if (t != null) {
          t.visible = false;
        }
      }
      if (this._mode === BreedPetView.MODE_NORMAL && this._canBreed) {
        this.showButton("breed");
      }
      this._buttons.autoArrangeItems = true;
      this._buttons.visible = true;
    }
  }
  buttonEventProc(e, t) {
    if (this.disposed || this._window?.disposed !== false) return;
    let r = false;
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.name === "button") {
        r = true;
        if (t.parent?.name === "breed") {
          this.widget?.showBreedMonsterPlantsConfirmationView(
            this._useProductItem?.requestRoomObjectId ?? 0,
            this._useProductItem?.targetRoomObjectId ?? 0,
            false,
          );
        }
      }
    } else {
      super.buttonEventProc(e, t);
    }
    if (r) {
      this.widget?.removeBreedPetViews();
    }
  }
  get widget() {
    return this._widget;
  }
};
