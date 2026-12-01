var BreedPetsResultView = class BreedPetsResultView {
  constructor(e) {
    this._widget = e;
  }
  static {
    __name(this, "BreedPetsResultView");
  }
  static ELEM_LIST = "element_list";
  static PREVIEW_LIST = "preview_list";
  static PREVIEW_BUTTONLIST = "preview_buttonlist";
  static ELEM_SEED1_ITEMLIST = "seed1_itemlist";
  static ELEM_SEED2_ITEMLIST = "seed2_itemlist";
  static ELEM_SEED1_BUTTONLIST = "seed1_buttonlist";
  static ELEM_SEED2_BUTTONLIST = "seed2_buttonlist";
  static ELEM_HEADER_CLOSE_BUTTON = "header_button_close";
  static ELEM_CLOSE_BUTTON = "close_button";
  static ELEM_SAVE_BUTTON = "save_button";
  static ELEM_PLACE_BUTTON1 = "place_button1";
  static ELEM_PLACE_BUTTON2 = "place_button2";
  static ELEM_PICK_BUTTON1 = "pick_button1";
  static ELEM_PICK_BUTTON2 = "pick_button2";
  static ELEM_PREVIEW_IMAGE = "preview_image";
  static ELEM_PREVIEW_IMAGE2 = "preview_image2";
  static ELEM_PREVIEW_IMAGE_REGION = "preview_image_region";
  static ELEM_PREVIEW_IMAGE_REGION2 = "preview_image_region2";
  static ELEM_BUTTON_LIST = "button_list";
  static ELEM_DESCRIPTION = "description";
  static ELEM_DESCRIPTION_SORRY = "description_sorry";
  static ELEM_INFO = "info";
  static ELEM_INFO_SORRY = "info_sorry";
  static ELEM_INFO_MUTATE1 = "info_mutate1";
  static ELEM_INFO_MUTATE2 = "info_mutate2";
  static ELEM_OK_BUTTON = "ok_button";
  _window = null;
  _previewerDisposed = false;
  _resultData = null;
  _resultData2 = null;
  _placingItemToRoom = false;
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
    this._resultData = e;
    this._resultData2 = t;
    this.setWindowContent();
    this.show();
  }
  imageReady(e, t) {
    if (!this.disposed) {
      this.updatePreviewImage(
        t,
        e === 1 ? BreedPetsResultView.ELEM_PREVIEW_IMAGE2 : BreedPetsResultView.ELEM_PREVIEW_IMAGE,
      );
    }
  }
  imageFailed(e) {}
  close() {
    this._widget.removeBreedPetsResultView(this);
  }
  show() {
    this._placingItemToRoom = false;
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  roomObjectRemoved(e) {
    if (!(this._resultData == null || this._resultData2 == null)) {
      if (this._resultData.stuffId === e || this._resultData2.stuffId === e) {
        this.updatePlacingButtons();
        this.show();
      }
    }
  }
  roomObjectAdded(e) {
    if (!(this._resultData == null || this._resultData2 == null)) {
      if (this._resultData.stuffId === e || this._resultData2.stuffId === e) {
        this.updatePlacingButtons();
        this.show();
      }
    }
  }
  updatePlacingButtons() {
    this.updateButtons(this._resultData, BreedPetsResultView.ELEM_PLACE_BUTTON1, BreedPetsResultView.ELEM_PICK_BUTTON1);
    this.updateButtons(
      this._resultData2,
      BreedPetsResultView.ELEM_PLACE_BUTTON2,
      BreedPetsResultView.ELEM_PICK_BUTTON2,
    );
    this.arrangeListItems();
  }
  setWindowContent() {
    if (this._resultData == null || this._resultData2 == null) return;
    let e = this._widget.handler?.container?.sessionDataManager ?? null;
    let t = e?.getFloorItemData(this._resultData.classId) ?? null;
    let r = e?.getFloorItemData(this._resultData2.classId) ?? null;
    this._widget.localization?.registerParameter("breedpetsresult.widget.seed1.name", "name", t?.localizedName ?? "");
    this._widget.localization?.registerParameter("breedpetsresult.widget.seed2.name", "name", r?.localizedName ?? "");
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed1.description",
      "name",
      this._resultData.userName,
    );
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed2.description",
      "name",
      this._resultData2.userName,
    );
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed1.raritylevel",
      "level",
      this._resultData.rarityLevel.toString(),
    );
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed2.raritylevel",
      "level",
      this._resultData2.rarityLevel.toString(),
    );
    let a = e?.userId ?? 0;
    let s = this._resultData.userId === a;
    let o = this._resultData2.userId === a;
    let d = s || o;
    if (!d) {
      let l = this._resultData.userName !== "" ? this._resultData.userName : (this._resultData2.userName ?? "");
      this._widget.localization?.registerParameter("breedpetsresult.widget.text.sorry", "name", l);
    }
    if (this._window == null) {
      let l = this._widget.assets?.getAssetByName("breed_pets_result_xml")?.content ?? null;
      this._window = l != null ? this._widget.windowManager?.buildFromXML(l) : null;
      if (this._window == null) return;
      this.addClickListener(BreedPetsResultView.ELEM_HEADER_CLOSE_BUTTON);
    }
    this._window.center();
    this._window.visible = true;
    this.enableElement(BreedPetsResultView.ELEM_SEED1_BUTTONLIST, false);
    this.enableElement(BreedPetsResultView.ELEM_SEED2_BUTTONLIST, false);
    this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON1, false);
    this.enableElement(BreedPetsResultView.ELEM_PICK_BUTTON1, false);
    this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON2, false);
    this.enableElement(BreedPetsResultView.ELEM_PICK_BUTTON2, false);
    this.enableElement(BreedPetsResultView.ELEM_CLOSE_BUTTON, false);
    if (s) {
      this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON1, true);
      this.enableElement(BreedPetsResultView.ELEM_SEED1_BUTTONLIST, true);
    }
    if (o) {
      this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON2, true);
      this.enableElement(BreedPetsResultView.ELEM_SEED2_BUTTONLIST, true);
    }
    if (d) {
      this.enableElement(BreedPetsResultView.PREVIEW_BUTTONLIST, true);
    }
    this.enableElement(BreedPetsResultView.ELEM_SEED2_ITEMLIST, true);
    if (this._resultData2.stuffId === -1) {
      this.enableElement(BreedPetsResultView.ELEM_SEED2_ITEMLIST, false);
    }
    this.enableElement(BreedPetsResultView.ELEM_DESCRIPTION, true);
    this.enableElement(BreedPetsResultView.ELEM_INFO, true);
    this.enableElement(BreedPetsResultView.ELEM_DESCRIPTION_SORRY, false);
    this.enableElement(BreedPetsResultView.ELEM_INFO, false);
    this.enableElement(BreedPetsResultView.ELEM_BUTTON_LIST, false);
    this.enableElement(BreedPetsResultView.ELEM_CLOSE_BUTTON, false);
    if (!d) {
      this.enableElement(BreedPetsResultView.PREVIEW_BUTTONLIST, false);
      this.enableElement(BreedPetsResultView.ELEM_DESCRIPTION, false);
      this.enableElement(BreedPetsResultView.ELEM_INFO, false);
      this.enableElement(BreedPetsResultView.ELEM_SAVE_BUTTON, false);
      this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON1, false);
      this.enableElement(BreedPetsResultView.ELEM_PICK_BUTTON1, false);
      this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON2, false);
      this.enableElement(BreedPetsResultView.ELEM_PICK_BUTTON2, false);
      this.enableElement(BreedPetsResultView.ELEM_BUTTON_LIST, true);
      this.enableElement(BreedPetsResultView.ELEM_DESCRIPTION_SORRY, true);
      this.enableElement(BreedPetsResultView.ELEM_INFO_SORRY, true);
      this.enableElement(BreedPetsResultView.ELEM_CLOSE_BUTTON, true);
    }
    this.enableElement(BreedPetsResultView.ELEM_INFO_MUTATE1, this._resultData.hasMutation);
    this.enableElement(BreedPetsResultView.ELEM_INFO_MUTATE2, this._resultData2.hasMutation);
    this.addClickListener(BreedPetsResultView.ELEM_SAVE_BUTTON);
    this.addClickListener(BreedPetsResultView.ELEM_CLOSE_BUTTON);
    this.addClickListener(BreedPetsResultView.ELEM_PLACE_BUTTON1);
    this.addClickListener(BreedPetsResultView.ELEM_PLACE_BUTTON2);
    this.addClickListener(BreedPetsResultView.ELEM_PICK_BUTTON1);
    this.addClickListener(BreedPetsResultView.ELEM_PICK_BUTTON2);
    this.addClickListener(BreedPetsResultView.ELEM_PREVIEW_IMAGE_REGION);
    this.addClickListener(BreedPetsResultView.ELEM_PREVIEW_IMAGE_REGION2);
    let c = this.resolvePreviewImage(t?.id ?? 0);
    this.updatePreviewImage(c ?? new BitmapData(10, 10), BreedPetsResultView.ELEM_PREVIEW_IMAGE);
    let f = this.resolvePreviewImage(r?.id ?? 0);
    this.updatePreviewImage(f ?? new BitmapData(10, 10), BreedPetsResultView.ELEM_PREVIEW_IMAGE2);
    this.arrangeListItems();
    this._window.invalidate();
  }
  resolvePreviewImage(e) {
    return (
      (
        this._widget.handler?.container?.roomEngine?.getFurnitureImage(
          e,
          new Vector3d(90, 0, 0),
          64,
          this,
          0,
          null,
          -1,
          -1,
          null,
        ) ?? null
      )?.data ?? null
    );
  }
  arrangeListItems() {
    this.arrangeListItem(BreedPetsResultView.ELEM_SEED1_ITEMLIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_SEED2_ITEMLIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_SEED1_BUTTONLIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_SEED2_BUTTONLIST);
    this.arrangeListItem(BreedPetsResultView.PREVIEW_BUTTONLIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_BUTTON_LIST);
    this.arrangeListItem(BreedPetsResultView.PREVIEW_LIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_LIST);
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
  enableElement(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      r.visible = t;
    }
  }
  addClickListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  hide() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  onMouseClick = __name((e) => {
    if (!(this._resultData == null || this._resultData2 == null))
      switch (e.target?.name) {
        case BreedPetsResultView.ELEM_HEADER_CLOSE_BUTTON:
        case BreedPetsResultView.ELEM_CLOSE_BUTTON:
          this.close();
          break;
        case BreedPetsResultView.ELEM_PLACE_BUTTON1:
          this._placingItemToRoom = this.placeItemToRoom(this._resultData.stuffId);
          if (this._placingItemToRoom) {
            this.close();
          }
          break;
        case BreedPetsResultView.ELEM_PLACE_BUTTON2:
          this._placingItemToRoom = this.placeItemToRoom(this._resultData2.stuffId);
          if (this._placingItemToRoom) {
            this.close();
          }
          break;
        case BreedPetsResultView.ELEM_PICK_BUTTON1:
          this.pickItemFromRoom(this._resultData.stuffId);
          break;
        case BreedPetsResultView.ELEM_PICK_BUTTON2:
          this.pickItemFromRoom(this._resultData2.stuffId);
          break;
        case BreedPetsResultView.ELEM_PREVIEW_IMAGE_REGION:
          this.selectItemFromInventoryOrRoom(this._resultData.stuffId);
          break;
        case BreedPetsResultView.ELEM_PREVIEW_IMAGE_REGION2:
          this.selectItemFromInventoryOrRoom(this._resultData2.stuffId);
          break;
        case BreedPetsResultView.ELEM_OK_BUTTON:
        case BreedPetsResultView.ELEM_SAVE_BUTTON:
          this.hide();
          break;
      }
  }, "onMouseClick");
  selectItemFromInventoryOrRoom(e) {
    if (this.findInventoryFloorItemById(e) != null) {
      this._widget.handler?.container?.inventory?.toggleInventoryPage(InventoryCategory.FURNITURE);
      return true;
    }
    let r = this.findRoomObject(e);
    if (r != null) {
      let a = this._widget.handler?.container?.roomSession?.roomId ?? 0;
      this._widget.handler?.container?.roomEngine?.selectRoomObject(
        a,
        r.getId(),
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      );
      return true;
    }
    return false;
  }
  pickItemFromRoom(e) {
    let t = this.findRoomObject(e);
    return t != null
      ? (this._widget.handler?.container?.roomEngine?.modifyRoomObject(
          t.getId(),
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          RoomObjectOperationEnum.OBJECT_PICKUP,
        ),
        true)
      : false;
  }
  placeItemToRoom(e) {
    let t = this.findInventoryFloorItemById(e);
    return this.requestSelectedFurniPlacement(t);
  }
  findRoomObject(e) {
    let t = this._widget.handler?.container?.roomSession?.roomId ?? 0;
    return (
      this._widget.handler?.container?.roomEngine?.getRoomObject(
        t,
        e,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      ) ?? null
    );
  }
  findInventoryFloorItemById(e) {
    return (this._widget.handler?.container?.inventory ?? null)?.getFloorItemById(-e) ?? null;
  }
  requestSelectedFurniPlacement(e) {
    let t = this._widget.handler?.container?.inventory ?? null;
    return e == null ||
      t == null ||
      e.category === FurniCategory.FLOOR ||
      e.category === FurniCategory.WALL_PAPER ||
      e.category === FurniCategory.LANDSCAPE
      ? false
      : t.requestSelectedFurniToMover(e);
  }
  updateButtons(e, t, r) {
    if (this._window == null || e == null) return;
    let a = this._widget.handler?.container?.sessionDataManager?.userId ?? 0;
    let s = e.userId === a;
    let o = false;
    let d = false;
    if (this.findRoomObject(e.stuffId) != null) {
      d = true;
    }
    if (!d) {
      o = this.findInventoryFloorItemById(e.stuffId) != null;
    }
    let f = this._window.findChildByName(t);
    let l = this._window.findChildByName(r);
    if (f != null) {
      f.visible = false;
      if (s && (o || (!o && !d))) {
        f.visible = true;
      }
    }
    if (l != null) {
      l.visible = false;
      if (s && d) {
        l.visible = true;
      }
    }
  }
};
