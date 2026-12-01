var CatalogObjectMover = class CatalogObjectMover {
  static {
    __name(this, "CatalogObjectMover");
  }
  static OVERLAY_SPRITE_NAME = "CatalogOverlaySprite";
  _roomEngine = null;
  _mainContainer = null;
  _state = false;
  set roomEngine(e) {
    this._roomEngine = e;
  }
  set mainContainer(e) {
    this._mainContainer = e;
  }
  get state() {
    return this._state;
  }
  dispose() {
    this.releaseOverlaySprite();
    this._mainContainer = null;
    this._roomEngine = null;
    this._state = false;
  }
  imageReady(e, t) {}
  imageFailed(e) {}
  onMainContainerEvent(e, t, r) {
    if (this._roomEngine == null) return;
    let a = e;
    switch (e.type) {
      case WindowMouseEvent.MOVE:
        if (a == null || r == null || r.operation !== RoomObjectOperationEnum.OBJECT_PLACE) return;
        if (this.getIconSprite() == null) {
          let s = this.getFurniImageResult(r);
          if (s?.data == null) return;
          this.createOverlaySprite(s.data);
        }
        this._state = true;
        this.moveOverlaySprite(a.stageX, a.stageY);
        break;
      case WindowMouseEvent.OUT:
        if (a != null && this._state) {
          let s = e.target;
          if (s != null && a.localX >= 0 && a.localX < s.width && a.localY >= 0 && a.localY < s.height) return;
          this.resetIcon();
        }
        break;
      default:
        break;
    }
  }
  resetIcon() {
    if (this._state) {
      this.releaseOverlaySprite();
      this._state = false;
    }
  }
  getFurniImageResult(e) {
    return this._roomEngine == null
      ? null
      : e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
        ? this._roomEngine.getFurnitureIcon(e.typeId, this)
        : e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          ? this._roomEngine.getWallItemIcon(e.typeId, this, e.instanceData)
          : null;
  }
  createOverlaySprite(e) {
    let t = this.getDesktopSprite();
    if (t == null || this.getIconSprite() != null) return;
    let r = new FlashSprite();
    r.name = CatalogObjectMover.OVERLAY_SPRITE_NAME;
    r.mouseEnabled = false;
    r.visible = true;
    let a = new Bitmap();
    a.bitmapData = e;
    r.addChild(a);
    t.addChild(r);
  }
  getDesktopSprite() {
    let e = this._mainContainer?.desktop?.getDisplayObject() ?? null;
    return e instanceof FlashSprite ? e : null;
  }
  getIconSprite() {
    return this.getDesktopSprite()?.getChildByName(CatalogObjectMover.OVERLAY_SPRITE_NAME);
  }
  moveOverlaySprite(e, t) {
    let r = this.getIconSprite();
    if (r != null) {
      r.x = e - Math.round(r.width / 2);
      r.y = t - Math.round(r.height / 2);
    }
  }
  releaseOverlaySprite() {
    let e = this.getDesktopSprite();
    let t = this.getIconSprite();
    if (e == null || t == null) return;
    let r = t.numChildren > 0 ? t.removeChildAt(0) : null;
    if (r?.bitmapData != null) {
      r.bitmapData.dispose();
    }
    e.removeChild(t);
  }
};
