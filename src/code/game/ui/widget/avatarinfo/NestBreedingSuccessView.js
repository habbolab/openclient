var NestBreedingSuccessView = class NestBreedingSuccessView {
  constructor(widget) {
    this._widget = widget;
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
  open(petId, rarityCategory) {
    this._petId = petId;
    this._rarityCategory = rarityCategory;
    let userDataByIndex = this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(petId) ?? null;
    if (userDataByIndex != null) {
      this.setWindowContent(userDataByIndex.name, userDataByIndex.figure);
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
  imageReady(imageId, bitmapData) {
    if (!this.disposed) {
      this.updatePreviewImage(bitmapData, "pet_image");
    }
  }
  imageFailed(imageId) {}
  setWindowContent(petName, figure) {
    if (this._window == null) {
      let content = this._widget.assets?.getAssetByName("nestBreedingSuccess_xml")?.content ?? null;
      this._window = content != null ? this._widget.windowManager?.buildFromXML(content) : null;
      if (this._window == null) return;
      this.addClickListener(NestBreedingSuccessView.ELEM_CLOSE_BUTTON);
    }
    this._window.center();
    this._window.visible = true;
    this.addClickListener(NestBreedingSuccessView.ELEM_OK_BUTTON);
    this._window.findChildByName("pet.name").caption = petName;
    this._window.findChildByName("pet.raritycategory").caption =
      `\${breedpets.nestbreeding.success.raritycategory.${this._rarityCategory}}`;
    let previewImage = this.resolvePreviewImage(figure);
    this.updatePreviewImage(previewImage ?? new BitmapData(10, 10), "pet_image");
    this._window.invalidate();
  }
  resolvePreviewImage(figure, size = 64) {
    let petFigureData = new PetFigureData(figure);
    return (
      (
        this._widget.handler?.roomEngine?.getPetImage(
          petFigureData.typeId,
          petFigureData.paletteId,
          petFigureData.color,
          new Vector3d(90),
          size,
          this,
          true,
          0,
          petFigureData.customParts,
          "std",
        ) ?? null
      )?.data ?? null
    );
  }
  updatePreviewImage(bitmapData, elementName) {
    if (this._window == null || bitmapData == null) return;
    let previewElement = this._window.findChildByName(elementName);
    if (previewElement == null) return;
    previewElement.bitmap = new BitmapData(previewElement.width, previewElement.height, true, 16777215);
    let flashPoint = new FlashPoint(
      (previewElement.width - bitmapData.width) / 2,
      (previewElement.height - bitmapData.height) / 2,
    );
    previewElement.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
  }
  addClickListener(elementName) {
    this._window?.findChildByName(elementName)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((event) => {
    switch (event.target?.name) {
      case NestBreedingSuccessView.ELEM_CLOSE_BUTTON:
      case NestBreedingSuccessView.ELEM_CANCEL_BUTTON:
      case NestBreedingSuccessView.ELEM_OK_BUTTON:
        this.close();
        break;
    }
  }, "onMouseClick");
};
