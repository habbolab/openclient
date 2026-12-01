var ConfirmPetBreedingView = class ConfirmPetBreedingView {
  constructor(e) {
    this._widget = e;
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
  open(e, t, r, a, s, o, d) {
    this._requestRoomObjectId = e;
    this._targetRoomObjectId = t;
    this._stuffId = r;
    this._rarityCategories = a;
    this._resultPetTypeId = s;
    let c = this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(e) ?? null;
    let f = this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    if (!(c == null || f == null)) {
      c.petLevel = o;
      f.petLevel = d;
      this.setWindowContent(c, f);
      if (this._window != null) {
        this._window.visible = true;
      }
    }
  }
  imageReady(e, t) {
    if (this.disposed) return;
    let r = this._pendingImageRequests.getValue(e);
    if (r != null) {
      this.updatePreviewImage(t, r);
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
      let f = this._widget.assets?.getAssetByName("confirm_pet_breeding_xml")?.content ?? null;
      this._window = f != null ? this._widget.windowManager?.buildFromXML(f) : null;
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
    let s = this._widget.assets?.getAssetByName("pet_breeding_pet_preview_xml")?.content ?? null;
    let o = s != null ? this._widget.windowManager?.buildFromXML(s) : null;
    let d = 1;
    for (let f of this._rarityCategories) {
      this._widget.localization?.registerParameter(
        `breedpets.confirmation.widget.raritycategory.${d}`,
        "percent",
        f.chance.toString(),
      );
      let l = this._window.findChildByName(`breeds${d}`);
      l?.removeListItems();
      for (let b of f.breeds) {
        if (l == null || o == null) continue;
        let _ = new PetFigureData([this._resultPetTypeId, b].join(" "));
        let u = o.clone();
        if (u == null) continue;
        u.name = `breed.${b}`;
        u.bitmap = new BitmapData(u.width, u.height, true, 16777215);
        l.addListItem(u);
        let p = this.resolvePreviewImage(_.figureString, u.name, 64);
        this.updatePreviewImage(p ?? new BitmapData(25, 25, true, 16777215), u.name);
      }
      d++;
    }
    this.arrangeListItems();
    this._window.findChildByName("puppy.name.input")?.setSelection(0, 0);
    this._window.invalidate();
  }
  resolvePreviewImage(e, t, r = 64) {
    let a = new PetFigureData(e);
    let s =
      this._widget.handler?.roomEngine?.getPetImage(
        a.typeId,
        a.paletteId,
        a.color,
        new Vector3d(90),
        r,
        this,
        true,
        0,
        a.customParts,
        "std",
      ) ?? null;
    if (s != null && s.id > 0) {
      this._pendingImageRequests.add(s.id, t);
    }
    return s?.data ?? null;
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
  enableElement(e, t, r) {
    let a = this._window?.findChildByName(e);
    if (a != null) {
      a.visible = r;
      if (t) {
        a.enable();
      } else {
        a.disable();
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
        let t = this._window?.findChildByName("puppy.name.input")?.caption ?? "";
        if (t.length === 0)
          this._widget.windowManager?.simpleAlert(
            "${breedpets.confirmation.alert.title}",
            "${breedpets.confirmation.alert.name.required.head}",
            "${breedpets.confirmation.alert.name.required.desc}",
          );
        else {
          let r =
            this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(this._requestRoomObjectId) ?? null;
          let a =
            this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(this._targetRoomObjectId) ?? null;
          if (r != null && a != null) {
            this._widget.confirmPetBreeding(this._stuffId, t, r.webID, a.webID);
            this.disable();
          }
        }
        break;
      }
    }
  }, "onMouseClick");
};
