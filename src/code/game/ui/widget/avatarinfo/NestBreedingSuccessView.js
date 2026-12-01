var NestBreedingSuccessView = class NestBreedingSuccessView {
  constructor(e) {
    this._widget = e;
  }
  static {
    __name(this, "NestBreedingSuccessView");
  }
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_CANCEL_BUTTON = "cancel_button";
  static ELEM_OK_BUTTON = "button.ok";
  _window = null;
  _previewerDisposed = false;
  _petId = 0;
  _rarityCategory = 0;
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    if (!this.disposed) {
      this._previewerDisposed = true;
      this._window?.dispose();
      this._window = null;
    }
  }
  open(e, t) {
    this._petId = e;
    this._rarityCategory = t;
    let r = this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(e) ?? null;
    if (r != null) {
      this.setWindowContent(r.name, r.figure);
      if (this._window != null) {
        this._window.visible = true;
      }
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  imageReady(e, t) {
    if (!this.disposed) {
      this.updatePreviewImage(t, "pet_image");
    }
  }
  imageFailed(e) {}
  setWindowContent(e, t) {
    if (this._window == null) {
      let a = this._widget.assets?.getAssetByName("nestBreedingSuccess_xml")?.content ?? null;
      this._window = a != null ? this._widget.windowManager?.buildFromXML(a) : null;
      if (this._window == null) return;
      this.addClickListener(NestBreedingSuccessView.ELEM_CLOSE_BUTTON);
    }
    this._window.center();
    this._window.visible = true;
    this.addClickListener(NestBreedingSuccessView.ELEM_OK_BUTTON);
    this._window.findChildByName("pet.name").caption = e;
    this._window.findChildByName("pet.raritycategory").caption =
      `\${breedpets.nestbreeding.success.raritycategory.${this._rarityCategory}}`;
    let r = this.resolvePreviewImage(t);
    this.updatePreviewImage(r ?? new BitmapData(10, 10), "pet_image");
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
  updatePreviewImage(e, t) {
    if (this._window == null || e == null) return;
    let r = this._window.findChildByName(t);
    if (r == null) return;
    r.bitmap = new BitmapData(r.width, r.height, true, 16777215);
    let a = new FlashPoint((r.width - e.width) / 2, (r.height - e.height) / 2);
    r.bitmap.copyPixels(e, e.rect, a, null, null, true);
  }
  addClickListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((e) => {
    switch (e.target?.name) {
      case NestBreedingSuccessView.ELEM_CLOSE_BUTTON:
      case NestBreedingSuccessView.ELEM_CANCEL_BUTTON:
      case NestBreedingSuccessView.ELEM_OK_BUTTON:
        this.close();
        break;
    }
  }, "onMouseClick");
};
