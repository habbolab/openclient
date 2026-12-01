var PetsGridItem = class PetsGridItem {
  constructor(e, t, r, a, s) {
    this._petsView = e;
    this._petData = t;
    this._assets = r;
    this._isUnseen = s;
    if (this._petsView == null || this._petData == null || this._assets == null || a == null) return;
    let d = this._assets.getAssetByName("inventory_thumb_xml")?.content;
    if (d == null || ((this._window = a.buildFromXML(d)), this._window == null)) return;
    this._window.procedure = (...u) => this.eventHandler(u[0], u[1]);
    let c = 64;
    let f = 3;
    let l = false;
    let b = null;
    if (this._petData.typeId === PetTypeEnum.HORSE) {
      c = 32;
      f = 2;
      l = true;
    } else {
      if (this._petData.typeId === PetTypeEnum.COW) {
        c = 64;
        f = 3;
        l = true;
      } else {
        if (this._petData.typeId === PetTypeEnum.GNOME || this._petData.typeId === PetTypeEnum.LEPRECHAUN) {
          c = 32;
          f = 3;
          l = true;
        } else {
          if (this._petData.typeId === PetTypeEnum.MONSTERPLANT) {
            c = 32;
            f = 2;
            l = true;
            b = this._petData.level >= 7 ? "std" : `grw${this._petData.level}`;
          }
        }
      }
    }
    let _ = this._petsView.getPetImage(this._petData, f, l, this, c, b);
    this.setPetImage(_);
    this.updateRarityOverlay();
    this.updateStatusGraphics();
  }
  static {
    __name(this, "PetsGridItem");
  }
  static THUMB_COLOR_NORMAL = 13421772;
  static THUMB_COLOR_UNSEEN = 10275685;
  _window = null;
  _bGCOLOR = null;
  _isSelected = false;
  _imageDownloadId = -1;
  _mouseButtonDown = false;
  get window() {
    return this._window;
  }
  get pet() {
    return this._petData;
  }
  updatePet(e) {
    this._petData = e;
  }
  get imageDownloadId() {
    return this._imageDownloadId;
  }
  set imageDownloadId(e) {
    this._imageDownloadId = e;
  }
  dispose() {
    this._assets = null;
    this._petsView = null;
    this._petData = null;
    this._bGCOLOR = null;
    this._imageDownloadId = -1;
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
  }
  setPetImage(e) {
    let t = this._window?.findChildByName("bitmap");
    if (t == null || e == null) return;
    let r = new BitmapData(t.width, t.height, true, 0);
    r.copyPixels(e, e.rect, new FlashPoint(r.width / 2 - e.width / 2, r.height / 2 - e.height / 2));
    t.bitmap?.dispose();
    t.bitmap = r;
  }
  setUnseen(e) {
    if (this._isUnseen !== e) {
      this._isUnseen = e;
      this.updateStatusGraphics();
    }
  }
  setSelected(e) {
    if (this._isSelected !== e) {
      this._isSelected = e;
      if (this._window == null) return;
      this.updateStatusGraphics();
    }
  }
  eventHandler(e, t) {
    switch (e?.type) {
      case WindowMouseEvent.DOWN:
        this._petsView?.setSelectedGridItem(this);
        this._mouseButtonDown = true;
        break;
      case WindowMouseEvent.UP:
        this._mouseButtonDown = false;
        break;
      case WindowMouseEvent.OUT:
        if (this._mouseButtonDown) {
          this._mouseButtonDown = false;
          this._petsView?.placePetToRoom(this._petData?.id ?? 0, true);
        }
        break;
    }
  }
  updateStatusGraphics() {
    let e = this._window?.findChildByName("outline");
    if (e != null) {
      e.visible = this._isSelected;
    }
    if (this._bGCOLOR == null) {
      this._bGCOLOR = this._window?.findChildByTag("BG_COLOR") ?? null;
    }
    if (this._bGCOLOR != null) {
      this._bGCOLOR.color = this._isUnseen ? PetsGridItem.THUMB_COLOR_UNSEEN : PetsGridItem.THUMB_COLOR_NORMAL;
    }
  }
  updateRarityOverlay() {
    if (this._window == null) return;
    let e = this._window.findChildByName("rarity_item_overlay_container");
    if (e != null)
      if (this._petData != null && this._petData.rarityLevel >= 0) {
        let t = e.widget;
        if (t != null) {
          t.rarityLevel = this._petData.rarityLevel;
        }
        e.visible = true;
      } else e.visible = false;
  }
};
