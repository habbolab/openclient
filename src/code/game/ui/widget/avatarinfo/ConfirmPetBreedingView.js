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
  open(requestRoomObjectId, targetRoomObjectId, stuffId, rarityCategories, resultPetTypeId, o, d) {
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
      userDataByIndex.petLevel = o;
      userDataByIndex2.petLevel = d;
      this.setWindowContent(userDataByIndex, userDataByIndex2);
      if (this._window != null) {
        this._window.visible = true;
      }
    }
  }
  imageReady(e, bitmapData) {
    if (this.disposed) return;
    let value = this._pendingImageRequests.getValue(e);
    if (value != null) {
      this.updatePreviewImage(bitmapData, value);
    }
  }
  imageFailed(e) {}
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
  setWindowContent(e, t) {
    this._widget.localization?.registerParameter("breedpets.widget.title", "name", e.name);
    this._widget.localization?.registerParameter("breedpets.widget.pet1.name", "name", e.name);
    this._widget.localization?.registerParameter("breedpets.widget.pet2.name", "name", t.name);
    this._widget.localization?.registerParameter("breedpets.widget.pet1.description", "name", e.ownerName);
    this._widget.localization?.registerParameter("breedpets.widget.pet2.description", "name", t.ownerName);
    this._widget.localization?.registerParameter("breedpets.widget.pet1.level", "level", e.petLevel.toString());
    this._widget.localization?.registerParameter("breedpets.widget.pet2.level", "level", t.petLevel.toString());
    this._widget.localization?.registerParameter("breedpets.widget.request", "name", t.ownerName);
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
    let r = this.resolvePreviewImage(e.figure, "preview_image");
    this.updatePreviewImage(r ?? new BitmapData(10, 10), "preview_image");
    let a = this.resolvePreviewImage(t.figure, "preview_image2");
    this.updatePreviewImage(a ?? new BitmapData(10, 10), "preview_image2");
    let content = this._widget.assets?.getAssetByName("pet_breeding_pet_preview_xml")?.content ?? null;
    let o = content != null ? this._widget.windowManager?.buildFromXML(content) : null;
    let d = 1;
    for (let f of this._rarityCategories) {
      this._widget.localization?.registerParameter(
        `breedpets.confirmation.widget.raritycategory.${d}`,
        "percent",
        f.chance.toString(),
      );
      let childByName = this._window.findChildByName(`breeds${d}`);
      childByName?.removeListItems();
      for (let b of f.breeds) {
        if (childByName == null || o == null) continue;
        let petFigureData = new PetFigureData([this._resultPetTypeId, b].join(" "));
        let u = o.clone();
        if (u == null) continue;
        u.name = `breed.${b}`;
        u.bitmap = new BitmapData(u.width, u.height, true, 16777215);
        childByName.addListItem(u);
        let p = this.resolvePreviewImage(petFigureData.figureString, u.name, 64);
        this.updatePreviewImage(p ?? new BitmapData(25, 25, true, 16777215), u.name);
      }
      d++;
    }
    this.arrangeListItems();
    this._window.findChildByName("puppy.name.input")?.setSelection(0, 0);
    this._window.invalidate();
  }
  resolvePreviewImage(e, t, r = 64) {
    let petFigureData = new PetFigureData(e);
    let petImage =
      this._widget.handler?.roomEngine?.getPetImage(
        petFigureData.typeId,
        petFigureData.paletteId,
        petFigureData.color,
        new Vector3d(90),
        r,
        this,
        true,
        0,
        petFigureData.customParts,
        "std",
      ) ?? null;
    if (petImage != null && petImage.id > 0) {
      this._pendingImageRequests.add(petImage.id, t);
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
  arrangeListItem(e) {
    this._window?.findChildByName(e)?.arrangeListItems();
  }
  updatePreviewImage(bitmapData, t) {
    if (this._window == null || bitmapData == null) return;
    let childByName = this._window.findChildByName(t);
    if (childByName == null) return;
    childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 16777215);
    let flashPoint = new FlashPoint(
      (childByName.width - bitmapData.width) / 2,
      (childByName.height - bitmapData.height) / 2,
    );
    childByName.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
  }
  addClickListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  enableElement(e, t, r) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.visible = r;
      if (t) {
        childByName.enable();
      } else {
        childByName.disable();
      }
    }
  }
  onMouseClick = __name((e) => {
    switch (e.target?.name) {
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
