var BreedMonsterPlantsConfirmationView = class BreedMonsterPlantsConfirmationView {
  constructor(widget) {
    this._widget = widget;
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
  open(requestRoomObjectId, targetRoomObjectId, isRequested) {
    this._requestRoomObjectId = requestRoomObjectId;
    this._targetRoomObjectId = targetRoomObjectId;
    this._state = isRequested
      ? BreedMonsterPlantsConfirmationView.STATE_REQUESTED
      : BreedMonsterPlantsConfirmationView.STATE_NORMAL;
    let userDataByIndex =
      this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(requestRoomObjectId) ?? null;
    let targetUserData =
      this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(targetRoomObjectId) ?? null;
    if (!(userDataByIndex == null || targetUserData == null)) {
      this.setWindowContent(userDataByIndex, targetUserData);
      if (this._window != null) {
        this._window.visible = true;
      }
    }
  }
  imageReady(imageId, bitmapData) {
    if (!this.disposed) {
      this.updatePreviewImage(bitmapData, imageId === 1 ? "preview_image2" : "preview_image");
    }
  }
  imageFailed(imageId) {}
  setWindowContent(requestUserData, targetUserData) {
    this._widget.localization?.registerParameter("breedpets.widget.title", "name", requestUserData.name);
    this._widget.localization?.registerParameter("breedpets.widget.plant1.name", "name", requestUserData.name);
    this._widget.localization?.registerParameter("breedpets.widget.plant2.name", "name", targetUserData.name);
    this._widget.localization?.registerParameter(
      "breedpets.widget.plant1.description",
      "name",
      requestUserData.ownerName,
    );
    this._widget.localization?.registerParameter(
      "breedpets.widget.plant2.description",
      "name",
      targetUserData.ownerName,
    );
    this._widget.localization?.registerParameter(
      "breedpets.widget.plant1.raritylevel",
      "level",
      requestUserData.rarityLevel.toString(),
    );
    this._widget.localization?.registerParameter(
      "breedpets.widget.plant2.raritylevel",
      "level",
      targetUserData.rarityLevel.toString(),
    );
    this._widget.localization?.registerParameter("breedpets.widget.request", "name", targetUserData.ownerName);
    if (this._window == null) {
      let content = this._widget.assets?.getAssetByName("breed_pets_confirmation_xml")?.content ?? null;
      this._window = content != null ? this._widget.windowManager?.buildFromXML(content) : null;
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
    let requestPreviewImage = this.resolvePreviewImage(requestUserData.figure);
    this.updatePreviewImage(requestPreviewImage ?? new BitmapData(10, 10), "preview_image");
    let targetPreviewImage = this.resolvePreviewImage(targetUserData.figure);
    this.updatePreviewImage(targetPreviewImage ?? new BitmapData(10, 10), "preview_image2");
    this.arrangeListItems();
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
  arrangeListItems() {
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.BUTTON_LIST);
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.ELEM_PLANT1_ITEMLIST);
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.ELEM_PLANT2_ITEMLIST);
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.PREVIEW_LIST);
    this.arrangeListItem(BreedMonsterPlantsConfirmationView.ELEM_LIST);
    this._window?.resizeToFitContent();
  }
  arrangeListItem(elementName) {
    this._window?.findChildByName(elementName)?.arrangeListItems();
  }
  updatePreviewImage(bitmapData, elementName) {
    if (this._window == null || bitmapData == null) return;
    let previewElement = this._window.findChildByName(elementName);
    if (previewElement == null) return;
    previewElement.bitmap = new BitmapData(previewElement.width, previewElement.height);
    let content = this._widget.assets?.getAssetByName("breed_pets_preview_bg_png")?.content;
    if (content != null) {
      previewElement.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
    }
    let flashPoint = new FlashPoint(
      (previewElement.width - bitmapData.width) / 2,
      (previewElement.height - bitmapData.height) / 2,
    );
    previewElement.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  addClickListener(elementName) {
    this._window?.findChildByName(elementName)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  enableElement(elementName, visible) {
    let element = this._window?.findChildByName(elementName);
    if (element != null) {
      element.visible = visible;
    }
  }
  onMouseClick = __name((event) => {
    switch (event.target?.name) {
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
