var UseProductConfirmationView = class UseProductConfirmationView {
  constructor(e) {
    this._widget = e;
  }
  static {
    __name(this, "UseProductConfirmationView");
  }
  static PRODUCT_PAGE_UNKNOWN = -1;
  static PRODUCT_PAGE_SHAMPOO = 0;
  static PRODUCT_PAGE_CUSTOM_PART = 1;
  static PRODUCT_PAGE_CUSTOM_PART_SHAMPOO = 2;
  static PRODUCT_PAGE_SADDLE = 3;
  static PRODUCT_PAGE_REVIVE = 4;
  static PRODUCT_PAGE_REBREED = 5;
  static PRODUCT_PAGE_FERTILIZE = 6;
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_SAVE_BUTTON = "save_button";
  static ELEM_CANCEL = "cancel_text";
  static ELEM_OK_BUTTON = "ok_button";
  static ELEM_PREVIEW_IMAGE_REGION = "preview_image_region";
  _window = null;
  _previewerDisposed = false;
  _requestObjectId = -1;
  _targetRoomObjectId = -1;
  _previewCallbackId = 0;
  _furnitureData = null;
  _petData = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get requestObjectId() {
    return this._requestObjectId;
  }
  get targetRoomObjectId() {
    return this._targetRoomObjectId;
  }
  dispose() {
    if (!this.disposed) {
      this._window?.dispose();
      this._window = null;
      this._furnitureData = null;
      this._petData = null;
      this._previewerDisposed = true;
    }
  }
  open(e, t, r) {
    let a = this._widget.handler?.roomSession?.roomId ?? 0;
    let s = this._widget.handler?.roomEngine?.getRoomObject(a, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    if (s != null) {
      this._furnitureData = this._widget.handler?.getFurniData(s) ?? null;
      this._requestObjectId = s.getId();
    } else {
      this._furnitureData = this._widget.handler?.container?.sessionDataManager?.getFloorItemData(e) ?? null;
      this._requestObjectId = r;
    }
    this._targetRoomObjectId = t;
    this._petData = this._widget.handler?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    if (this._furnitureData == null || this._petData == null) return;
    let o = UseProductConfirmationView.PRODUCT_PAGE_UNKNOWN;
    switch (this._furnitureData.category) {
      case FurniCategory.PET_SHAMPOO:
        o = UseProductConfirmationView.PRODUCT_PAGE_SHAMPOO;
        break;
      case FurniCategory.PET_CUSTOM_PART:
        o = UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART;
        break;
      case FurniCategory.PET_CUSTOM_PART_SHAMPOO:
        o = UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART_SHAMPOO;
        break;
      case FurniCategory.PET_SADDLE:
        o = UseProductConfirmationView.PRODUCT_PAGE_SADDLE;
        break;
      case FurniCategory.MONSTERPLANT_REVIVAL:
        o = UseProductConfirmationView.PRODUCT_PAGE_REVIVE;
        break;
      case FurniCategory.MONSTERPLANT_REBREED:
        o = UseProductConfirmationView.PRODUCT_PAGE_REBREED;
        break;
      case FurniCategory.MONSTERPLANT_FERTILIZE:
        o = UseProductConfirmationView.PRODUCT_PAGE_FERTILIZE;
        break;
      default:
        break;
    }
    if (o !== UseProductConfirmationView.PRODUCT_PAGE_UNKNOWN) {
      this.setWindowContent(o);
      this._window?.center();
      if (this._window != null) {
        this._window.visible = true;
      }
    }
  }
  imageReady(e, t) {
    if (!this.disposed) {
      if (this._previewCallbackId === e) {
        this.updatePreviewImage(t);
        this._previewCallbackId = 0;
      }
    }
  }
  imageFailed(e) {}
  setWindowContent(e) {
    if (this._furnitureData == null || this._petData == null) return;
    this._widget.localization?.registerParameter("useproduct.widget.title", "name", this._petData.name);
    this._widget.localization?.registerParameter("useproduct.widget.title.monsterplant", "name", this._petData.name);
    this._widget.localization?.registerParameter(
      "useproduct.widget.title.monsterplant_rebreed",
      "name",
      this._petData.name,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.title.monsterplant_fertilize",
      "name",
      this._petData.name,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.monsterplant.plant.name",
      "name",
      this._petData.name,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.monsterplant.plant.raritylevel",
      "level",
      String(this._petData.rarityLevel),
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.monsterplant.plant.description",
      "name",
      this._petData.ownerName,
    );
    if (this._window == null) {
      let o = "use_product_widget_frame_xml";
      switch (e) {
        case UseProductConfirmationView.PRODUCT_PAGE_REVIVE:
          o = "use_product_widget_frame_monsterplant_xml";
          break;
        case UseProductConfirmationView.PRODUCT_PAGE_REBREED:
          o = "use_product_widget_frame_monsterplant_rebreed_xml";
          break;
        case UseProductConfirmationView.PRODUCT_PAGE_FERTILIZE:
          o = "use_product_widget_frame_monsterplant_fertilize_xml";
          break;
      }
      let d = this._widget.assets?.getAssetByName(o)?.content ?? null;
      this._window = d != null ? this._widget.windowManager?.buildFromXML(d) : null;
      this.addClickListener(UseProductConfirmationView.ELEM_CLOSE_BUTTON);
    }
    if (this._window == null) return;
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.saddle",
      "productName",
      this._furnitureData.localizedName,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.custompart",
      "productName",
      this._furnitureData.localizedName,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.custompartshampoo",
      "productName",
      this._furnitureData.localizedName,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.shampoo",
      "productName",
      this._furnitureData.localizedName,
    );
    this._widget.localization?.registerParameter(
      "useproduct.widget.text.revive_monsterplant",
      "productName",
      this._furnitureData.localizedName,
    );
    let t = this._window;
    let r = t.content;
    if (r == null) return;
    for (; r.numChildren > 0;) r.removeChildAt(0);
    let a = this.createWindow(e);
    if (a != null) {
      r.addChild(a);
    }
    t.resizeToFitContent();
    this.addClickListener(UseProductConfirmationView.ELEM_PREVIEW_IMAGE_REGION);
    this.addClickListener(UseProductConfirmationView.ELEM_SAVE_BUTTON);
    this.addClickListener(UseProductConfirmationView.ELEM_CANCEL);
    let s = this.resolvePreviewImage(this._furnitureData) ?? new BitmapData(10, 10);
    this.updatePreviewImage(s);
    this._window.invalidate();
  }
  createWindow(e) {
    let t = "";
    switch (e) {
      case UseProductConfirmationView.PRODUCT_PAGE_SHAMPOO:
        t = "use_product_controller_shampoo_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART:
        t = "use_product_controller_custom_part_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_CUSTOM_PART_SHAMPOO:
        t = "use_product_controller_custom_part_shampoo_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_SADDLE:
        t = "use_product_controller_saddle_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_REVIVE:
        t = "use_product_controller_revive_monsterplant_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_REBREED:
        t = "use_product_controller_rebreed_monsterplant_xml";
        break;
      case UseProductConfirmationView.PRODUCT_PAGE_FERTILIZE:
        t = "use_product_controller_fertilize_monsterplant_xml";
        break;
      default:
        throw new Error(`Invalid type for Use Product View content creation: ${e}`);
    }
    let r = this._widget.assets?.getAssetByName(t)?.content ?? null;
    return r != null ? this._widget.windowManager?.buildFromXML(r) : null;
  }
  resolvePreviewImage(e) {
    if (e == null || this._petData == null) return null;
    let t = new PetFigureData(this._petData.figure);
    let r = e.customParams.split(" ");
    let a = null;
    let s = null;
    switch (e.category) {
      case FurniCategory.PET_SHAMPOO: {
        if (r.length < 2) break;
        let o = r[1] ?? "";
        let d = this._widget.handler?.roomEngine?.getPetColorsByTag(Number.parseInt(r[0] ?? "-1", 10), o) ?? [];
        let c = this._widget.handler?.roomEngine?.getPetColor(Number.parseInt(r[0] ?? "-1", 10), t.paletteId);
        let f = t.paletteId;
        for (let l of d)
          if (c != null && l.breed === c.breed) {
            f = Number.parseInt(l.id, 10);
            break;
          }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            t.typeId,
            f,
            t.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            t.customParts,
          ) ?? null;
        break;
      }
      case FurniCategory.PET_CUSTOM_PART: {
        if (r.length < 4) break;
        let o = (r[1] ?? "").split(",");
        let d = (r[2] ?? "").split(",");
        let c = (r[3] ?? "").split(",");
        let f = [];
        for (let l = 0; l < o.length; l++) {
          let b = Number.parseInt(o[l] ?? "-1", 10);
          let _ = t.getCustomPart(b);
          let u = Number.parseInt(c[l] ?? "-1", 10);
          if (_ != null) {
            u = _.paletteId;
          }
          f.push(new PetCustomPart(b, Number.parseInt(d[l] ?? "-1", 10), u));
        }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            t.typeId,
            t.paletteId,
            t.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            f,
          ) ?? null;
        break;
      }
      case FurniCategory.PET_CUSTOM_PART_SHAMPOO: {
        if (r.length < 3) break;
        let o = (r[1] ?? "").split(",");
        let d = (r[2] ?? "").split(",");
        let c = [];
        for (let f = 0; f < o.length; f++) {
          let l = Number.parseInt(o[f] ?? "-1", 10);
          let _ = t.getCustomPart(l)?.partId ?? -1;
          c.push(new PetCustomPart(l, _, Number.parseInt(d[f] ?? "-1", 10)));
        }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            t.typeId,
            t.paletteId,
            t.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            c,
          ) ?? null;
        break;
      }
      case FurniCategory.PET_SADDLE: {
        if (r.length < 4) break;
        let o = (r[1] ?? "").split(",");
        let d = (r[2] ?? "").split(",");
        let c = (r[3] ?? "").split(",");
        let f = [];
        for (let l = 0; l < o.length; l++)
          f.push(
            new PetCustomPart(
              Number.parseInt(o[l] ?? "-1", 10),
              Number.parseInt(d[l] ?? "-1", 10),
              Number.parseInt(c[l] ?? "-1", 10),
            ),
          );
        for (let l of t.customParts)
          if (o.indexOf(String(l.layerId)) === -1) {
            f.push(l);
          }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            t.typeId,
            t.paletteId,
            t.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            f,
          ) ?? null;
        break;
      }
      case FurniCategory.MONSTERPLANT_REBREED:
      case FurniCategory.MONSTERPLANT_REVIVAL:
      case FurniCategory.MONSTERPLANT_FERTILIZE: {
        let o = "rip";
        let d = this.getRoomUserObject(this._petData.roomObjectId);
        if (d != null && ((o = d.getModel()?.getString(RoomObjectVariableEnum.AVATAR_POSTURE) ?? o), o === "rip")) {
          let c = this._petData.petLevel;
          o = c < 7 ? `grw${c}` : "std";
        }
        s =
          this._widget.handler?.roomEngine?.getPetImage(
            t.typeId,
            t.paletteId,
            t.color,
            new Vector3d(90),
            64,
            this,
            true,
            0,
            t.customParts,
            o,
          ) ?? null;
        break;
      }
      default:
        break;
    }
    if (s != null) {
      this._previewCallbackId = s.id;
      a = s.data;
    }
    return a;
  }
  getRoomUserObject(e) {
    let t = this._widget.handler?.roomEngine?.activeRoomId ?? 0;
    return this._widget.handler?.roomEngine?.getRoomObject(t, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
  }
  updatePreviewImage(e) {
    if (this._window == null || e == null) return;
    let t = this._window.findChildByName("preview_image");
    if (t == null) return;
    if (t.bitmap == null) {
      t.bitmap = new BitmapData(t.width, t.height, true, 0);
    } else {
      t.bitmap.fillRect(t.bitmap.rect, 0);
    }
    let r = this._widget.assets?.getAssetByName("use_product_preview_bg_png")?.content;
    if (r != null) {
      t.bitmap.copyPixels(r, r.rect, new FlashPoint(0, 0));
    }
    let a = new FlashPoint((t.width - e.width) / 2, (t.height - e.height) / 2);
    t.bitmap.copyPixels(e, e.rect, a, null, null, true);
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  addClickListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((e) => {
    switch (e.target?.name) {
      case UseProductConfirmationView.ELEM_PREVIEW_IMAGE_REGION:
        if (this._petData != null) {
          this.selectItemFromRoom(this._petData.roomObjectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
        }
        break;
      case UseProductConfirmationView.ELEM_CLOSE_BUTTON:
      case UseProductConfirmationView.ELEM_CANCEL:
      case UseProductConfirmationView.ELEM_OK_BUTTON:
        this.close();
        break;
      case UseProductConfirmationView.ELEM_SAVE_BUTTON:
        if (this._petData != null) {
          this._widget.messageListener?.processWidgetMessage(
            new RoomWidgetUseProductMessage(
              RoomWidgetUseProductMessage.PET_PRODUCT,
              this._requestObjectId,
              this._petData.webID,
            ),
          );
        }
        this.close();
        break;
    }
  }, "onMouseClick");
  selectItemFromRoom(e, t) {
    let r = this.findRoomObject(e, t);
    if (r != null) {
      let a = this._widget.handler?.container?.roomSession?.roomId ?? 0;
      this._widget.handler?.container?.roomEngine?.selectRoomObject(a, r.getId(), t);
      return true;
    }
    return false;
  }
  findRoomObject(e, t) {
    let r = this._widget.handler?.container?.roomSession?.roomId ?? 0;
    return this._widget.handler?.container?.roomEngine?.getRoomObject(r, e, t) ?? null;
  }
};
