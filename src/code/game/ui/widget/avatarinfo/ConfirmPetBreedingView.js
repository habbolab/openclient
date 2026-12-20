var ConfirmPetBreedingView = class ConfirmPetBreedingView {
  constructor(widget) {
    this._widget = widget;
  }
  static {
    __name(this, "ConfirmPetBreedingView");
  }
  static ELEM_LIST = "element_list";
  static PREVIEW_LIST = "preview_list";
  static ELEM_PET1_ITEMLIST = "pet1_itemlist";
  static ELEM_PET2_ITEMLIST = "pet2_itemlist";
  static ELEM_DESCRIPTION = "description";
  static ELEM_REQUEST = "request";
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_SAVE_BUTTON = "save_button";
  static ELEM_CANCEL_BUTTON = "cancel_button";
  static ELEM_OK_BUTTON = "ok_button";
  static BUTTON_LIST = "button_list";
  _window = null;
  _previewerDisposed = false;
  _requestRoomObjectId = 0;
  _targetRoomObjectId = 0;
  _stuffId = 0;
  _rarityCategories = [];
  _resultPetTypeId = 0;
  _pendingImageRequests = new HabboMap();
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
      this._pendingImageRequests.dispose();
    }
  }
  open(
    requestRoomObjectId,
    targetRoomObjectId,
    stuffId,
    rarityCategories,
    resultPetTypeId,
    requestPetLevel,
    targetPetLevel,
  ) {
    this._requestRoomObjectId = requestRoomObjectId;
    this._targetRoomObjectId = targetRoomObjectId;
    this._stuffId = stuffId;
    this._rarityCategories = rarityCategories;
    this._resultPetTypeId = resultPetTypeId;
    let userDataByIndex =
      this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(requestRoomObjectId) ?? null;
    let userDataByIndex2 =
      this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(targetRoomObjectId) ?? null;
    if (!(userDataByIndex == null || userDataByIndex2 == null)) {
      userDataByIndex.petLevel = requestPetLevel;
      userDataByIndex2.petLevel = targetPetLevel;
      this.setWindowContent(userDataByIndex, userDataByIndex2);
      if (this._window != null) {
        this._window.visible = true;
      }
    }
  }
  imageReady(imageId, bitmapData) {
    if (this.disposed) return;
    let value = this._pendingImageRequests.getValue(imageId);
    if (value != null) {
      this.updatePreviewImage(bitmapData, value);
    }
  }
  imageFailed(imageId) {}
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  enable() {
    this.enableElement(ConfirmPetBreedingView.ELEM_DESCRIPTION, false, false);
    this.enableElement(ConfirmPetBreedingView.ELEM_REQUEST, false, false);
    this.enableElement(ConfirmPetBreedingView.ELEM_CANCEL_BUTTON, true, true);
    this.enableElement(ConfirmPetBreedingView.ELEM_DESCRIPTION, true, true);
    this.enableElement(ConfirmPetBreedingView.ELEM_SAVE_BUTTON, true, true);
  }
  disable() {
    this.enableElement(ConfirmPetBreedingView.ELEM_DESCRIPTION, false, false);
    this.enableElement(ConfirmPetBreedingView.ELEM_REQUEST, false, false);
    this.enableElement(ConfirmPetBreedingView.ELEM_CANCEL_BUTTON, false, true);
    this.enableElement(ConfirmPetBreedingView.ELEM_DESCRIPTION, false, true);
    this.enableElement(ConfirmPetBreedingView.ELEM_SAVE_BUTTON, false, true);
  }
  setWindowContent(requestUserData, targetUserData) {
    this._widget.localization?.registerParameter("breedpets.widget.title", "name", requestUserData.name);
    this._widget.localization?.registerParameter("breedpets.widget.pet1.name", "name", requestUserData.name);
    this._widget.localization?.registerParameter("breedpets.widget.pet2.name", "name", targetUserData.name);
    this._widget.localization?.registerParameter(
      "breedpets.widget.pet1.description",
      "name",
      requestUserData.ownerName,
    );
    this._widget.localization?.registerParameter("breedpets.widget.pet2.description", "name", targetUserData.ownerName);
    this._widget.localization?.registerParameter(
      "breedpets.widget.pet1.level",
      "level",
      requestUserData.petLevel.toString(),
    );
    this._widget.localization?.registerParameter(
      "breedpets.widget.pet2.level",
      "level",
      targetUserData.petLevel.toString(),
    );
    this._widget.localization?.registerParameter("breedpets.widget.request", "name", targetUserData.ownerName);
    if (this._window == null) {
      let content = this._widget.assets?.getAssetByName("confirm_pet_breeding_xml")?.content ?? null;
      this._window = content != null ? this._widget.windowManager?.buildFromXML(content) : null;
      if (this._window == null) return;
      this.addClickListener(ConfirmPetBreedingView.ELEM_CLOSE_BUTTON);
    }
    this._window.center();
    this._window.visible = true;
    this.addClickListener(ConfirmPetBreedingView.ELEM_SAVE_BUTTON);
    this.addClickListener(ConfirmPetBreedingView.ELEM_CANCEL_BUTTON);
    this.enable();
    let requestPreviewImage = this.resolvePreviewImage(requestUserData.figure, "preview_image");
    this.updatePreviewImage(requestPreviewImage ?? new BitmapData(10, 10), "preview_image");
    let targetPreviewImage = this.resolvePreviewImage(targetUserData.figure, "preview_image2");
    this.updatePreviewImage(targetPreviewImage ?? new BitmapData(10, 10), "preview_image2");
    let content = this._widget.assets?.getAssetByName("pet_breeding_pet_preview_xml")?.content ?? null;
    let previewTemplate = content != null ? this._widget.windowManager?.buildFromXML(content) : null;
    let rarityCategoryIndex = 1;
    for (let rarityCategory of this._rarityCategories) {
      this._widget.localization?.registerParameter(
        `breedpets.confirmation.widget.raritycategory.${rarityCategoryIndex}`,
        "percent",
        rarityCategory.chance.toString(),
      );
      let childByName = this._window.findChildByName(`breeds${rarityCategoryIndex}`);
      childByName?.removeListItems();
      for (let breedId of rarityCategory.breeds) {
        if (childByName == null || previewTemplate == null) continue;
        let petFigureData = new PetFigureData([this._resultPetTypeId, breedId].join(" "));
        let breedPreview = previewTemplate.clone();
        if (breedPreview == null) continue;
        breedPreview.name = `breed.${breedId}`;
        breedPreview.bitmap = new BitmapData(breedPreview.width, breedPreview.height, true, 16777215);
        childByName.addListItem(breedPreview);
        let breedImage = this.resolvePreviewImage(petFigureData.figureString, breedPreview.name, 64);
        this.updatePreviewImage(breedImage ?? new BitmapData(25, 25, true, 16777215), breedPreview.name);
      }
      rarityCategoryIndex++;
    }
    this.arrangeListItems();
    this._window.findChildByName("puppy.name.input")?.setSelection(0, 0);
    this._window.invalidate();
  }
  resolvePreviewImage(figure, elementName, size = 64) {
    let petFigureData = new PetFigureData(figure);
    let petImage =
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
      ) ?? null;
    if (petImage != null && petImage.id > 0) {
      this._pendingImageRequests.add(petImage.id, elementName);
    }
    return petImage?.data ?? null;
  }
  arrangeListItems() {
    this.arrangeListItem(ConfirmPetBreedingView.BUTTON_LIST);
    this.arrangeListItem(ConfirmPetBreedingView.ELEM_PET1_ITEMLIST);
    this.arrangeListItem(ConfirmPetBreedingView.ELEM_PET2_ITEMLIST);
    this.arrangeListItem(ConfirmPetBreedingView.PREVIEW_LIST);
    this.arrangeListItem(ConfirmPetBreedingView.ELEM_LIST);
    this._window?.resizeToFitContent();
  }
  arrangeListItem(elementName) {
    this._window?.findChildByName(elementName)?.arrangeListItems();
  }
  updatePreviewImage(bitmapData, elementName) {
    if (this._window == null || bitmapData == null) return;
    let childByName = this._window.findChildByName(elementName);
    if (childByName == null) return;
    childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 16777215);
    let flashPoint = new FlashPoint(
      (childByName.width - bitmapData.width) / 2,
      (childByName.height - bitmapData.height) / 2,
    );
    childByName.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
  }
  addClickListener(elementName) {
    this._window?.findChildByName(elementName)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  enableElement(elementName, enabled, visible) {
    let childByName = this._window?.findChildByName(elementName);
    if (childByName != null) {
      childByName.visible = visible;
      if (enabled) {
        childByName.enable();
      } else {
        childByName.disable();
      }
    }
  }
  onMouseClick = __name((event) => {
    switch (event.target?.name) {
      case ConfirmPetBreedingView.ELEM_CLOSE_BUTTON:
      case ConfirmPetBreedingView.ELEM_CANCEL_BUTTON:
        this._widget.cancelPetBreeding(this._stuffId);
        this.close();
        break;
      case ConfirmPetBreedingView.ELEM_OK_BUTTON:
        this.disable();
        break;
      case ConfirmPetBreedingView.ELEM_SAVE_BUTTON: {
        let caption = this._window?.findChildByName("puppy.name.input")?.caption ?? "";
        if (caption.length === 0)
          this._widget.windowManager?.simpleAlert(
            "${breedpets.confirmation.alert.title}",
            "${breedpets.confirmation.alert.name.required.head}",
            "${breedpets.confirmation.alert.name.required.desc}",
          );
        else {
          let userDataByIndex =
            this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(this._requestRoomObjectId) ?? null;
          let userDataByIndex2 =
            this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(this._targetRoomObjectId) ?? null;
          if (userDataByIndex != null && userDataByIndex2 != null) {
            this._widget.confirmPetBreeding(this._stuffId, caption, userDataByIndex.webID, userDataByIndex2.webID);
            this.disable();
          }
        }
        break;
      }
    }
  }, "onMouseClick");
};
