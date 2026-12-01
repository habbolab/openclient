var BreedMonsterPlantsConfirmationView = class BreedMonsterPlantsConfirmationView {
  constructor(e) {
    this._widget = e;
  }
  static {
    __name(this, "BreedMonsterPlantsConfirmationView");
  }
  static STATE_NORMAL = 0;
  static STATE_REQUESTED = 1;
  static ELEM_LIST = "element_list";
  static PREVIEW_LIST = "preview_list";
  static ELEM_PLANT1_ITEMLIST = "plant1_itemlist";
  static ELEM_PLANT2_ITEMLIST = "plant2_itemlist";
  static ELEM_DESCRIPTION = "description";
  static ELEM_REQUEST = "request";
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_SAVE_BUTTON = "save_button";
  static ELEM_ACCEPT_BUTTON = "accept_button";
  static ELEM_CANCEL_BUTTON = "cancel_button";
  static ELEM_OK_BUTTON = "ok_button";
  static BUTTON_LIST = "button_list";
  _window = null;
  _previewerDisposed = false;
  _requestRoomObjectId = 0;
  _targetRoomObjectId = 0;
  _state = BreedMonsterPlantsConfirmationView.STATE_NORMAL;
  get disposed() {
    return this._previewerDisposed;
  }
  get requestRoomObjectId() {
    return this._requestRoomObjectId;
  }
  get targetRoomObjectId() {
    return this._targetRoomObjectId;
  }
  dispose() {
    if (!this.disposed) {
      this._previewerDisposed = true;
      this._window?.dispose();
      this._window = null;
    }
  }
  open(e, t, r) {
    this._requestRoomObjectId = e;
    this._targetRoomObjectId = t;
    this._state = r
      ? BreedMonsterPlantsConfirmationView.STATE_REQUESTED
      : BreedMonsterPlantsConfirmationView.STATE_NORMAL;
    let a = this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(e) ?? null;
    let s = this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    if (!(a == null || s == null)) {
      this.setWindowContent(a, s);
      if (this._window != null) {
        this._window.visible = true;
      }
    }
  }
  imageReady(e, t) {
    if (!this.disposed) {
      this.updatePreviewImage(t, e === 1 ? "preview_image2" : "preview_image");
    }
  }
  imageFailed(e) {}
  setWindowContent(e, t) {
    this._widget.localization?.registerParameter("breedpets.widget.title", "name", e.name);
    this._widget.localization?.registerParameter("breedpets.widget.plant1.name", "name", e.name);
    this._widget.localization?.registerParameter("breedpets.widget.plant2.name", "name", t.name);
    this._widget.localization?.registerParameter("breedpets.widget.plant1.description", "name", e.ownerName);
    this._widget.localization?.registerParameter("breedpets.widget.plant2.description", "name", t.ownerName);
    this._widget.localization?.registerParameter(
      "breedpets.widget.plant1.raritylevel",
      "level",
      e.rarityLevel.toString(),
    );
    this._widget.localization?.registerParameter(
      "breedpets.widget.plant2.raritylevel",
      "level",
      t.rarityLevel.toString(),
    );
    this._widget.localization?.registerParameter("breedpets.widget.request", "name", t.ownerName);
    if (this._window == null) {
      let s = this._widget.assets?.getAssetByName("breed_pets_confirmation_xml")?.content ?? null;
      this._window = s != null ? this._widget.windowManager?.buildFromXML(s) : null;
      if (this._window == null) return;
      this.addClickListener(BreedMonsterPlantsConfirmationView.ELEM_CLOSE_BUTTON);
    }
    switch (
      (this._window.center(),
      (this._window.visible = true),
      this.addClickListener(BreedMonsterPlantsConfirmationView.ELEM_SAVE_BUTTON),
      this.addClickListener(BreedMonsterPlantsConfirmationView.ELEM_ACCEPT_BUTTON),
      this.addClickListener(BreedMonsterPlantsConfirmationView.ELEM_CANCEL_BUTTON),
      this.enableElement(BreedMonsterPlantsConfirmationView.ELEM_DESCRIPTION, false),
      this.enableElement(BreedMonsterPlantsConfirmationView.ELEM_REQUEST, false),
      this.enableElement(BreedMonsterPlantsConfirmationView.ELEM_SAVE_BUTTON, false),
      this.enableElement(BreedMonsterPlantsConfirmationView.ELEM_ACCEPT_BUTTON, false),
      this.enableElement(BreedMonsterPlantsConfirmationView.ELEM_CANCEL_BUTTON, true),
      this._state)
    ) {
      case BreedMonsterPlantsConfirmationView.STATE_NORMAL:
        this.enableElement(BreedMonsterPlantsConfirmationView.ELEM_DESCRIPTION, true);
        this.enableElement(BreedMonsterPlantsConfirmationView.ELEM_SAVE_BUTTON, true);
        break;
      case BreedMonsterPlantsConfirmationView.STATE_REQUESTED:
        this.enableElement(BreedMonsterPlantsConfirmationView.ELEM_REQUEST, true);
        this.enableElement(BreedMonsterPlantsConfirmationView.ELEM_ACCEPT_BUTTON, true);
        break;
    }
    let r = this.resolvePreviewImage(e.figure);
    this.updatePreviewImage(r ?? new BitmapData(10, 10), "preview_image");
    let a = this.resolvePreviewImage(t.figure);
    this.updatePreviewImage(a ?? new BitmapData(10, 10), "preview_image2");
    this.arrangeListItems();
    this._window.invalidate();
  }
  resolvePreviewImage(e, t = 64) {
    let r = new PetFigureData(e);
    return (
      (
        this._widget.handler?.roomEngine?.getPetImage(
          r.typeId,
          r.paletteId,
          r.color,
          new Vector3d(90),
          t,
          this,
          true,
          0,
          r.customParts,
          "std",
        ) ?? null
      )?.data ?? null
    );
  }
  arrangeListItems() {
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.BUTTON_LIST);
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.ELEM_PLANT1_ITEMLIST);
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.ELEM_PLANT2_ITEMLIST);
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.PREVIEW_LIST);
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.ELEM_LIST);
    this._window?.resizeToFitContent();
  }
  arrangeListItem(e) {
    this._window?.findChildByName(e)?.arrangeListItems();
  }
  updatePreviewImage(e, t) {
    if (this._window == null || e == null) return;
    let r = this._window.findChildByName(t);
    if (r == null) return;
    r.bitmap = new BitmapData(r.width, r.height);
    let a = this._widget.assets?.getAssetByName("breed_pets_preview_bg_png")?.content;
    if (a != null) {
      r.bitmap.copyPixels(a, a.rect, new FlashPoint(0, 0));
    }
    let s = new FlashPoint((r.width - e.width) / 2, (r.height - e.height) / 2);
    r.bitmap.copyPixels(e, e.rect, s, null, null, true);
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  addClickListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  enableElement(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      r.visible = t;
    }
  }
  onMouseClick = __name((e) => {
    switch (e.target?.name) {
      case BreedMonsterPlantsConfirmationView.ELEM_CLOSE_BUTTON:
      case BreedMonsterPlantsConfirmationView.ELEM_CANCEL_BUTTON:
        this._widget.cancelBreedPets(this._requestRoomObjectId, this._targetRoomObjectId);
        this.close();
        break;
      case BreedMonsterPlantsConfirmationView.ELEM_OK_BUTTON:
        this.close();
        break;
      case BreedMonsterPlantsConfirmationView.ELEM_ACCEPT_BUTTON:
        this.close();
        this._widget.acceptBreedPets(this._requestRoomObjectId, this._targetRoomObjectId);
        break;
      case BreedMonsterPlantsConfirmationView.ELEM_SAVE_BUTTON:
        this._widget.breedPets(this._requestRoomObjectId, this._targetRoomObjectId);
        if (
          (this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(this._requestRoomObjectId)?.ownerId ??
            -1) !==
          (this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(this._targetRoomObjectId)?.ownerId ??
            -1)
        ) {
          this._widget.showBreedingPetsWaitingConfirmationAlert(this._requestRoomObjectId, this._targetRoomObjectId);
        }
        this.close();
        break;
    }
  }, "onMouseClick");
};
