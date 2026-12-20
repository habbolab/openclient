var HabbiconTileView = class HabbiconTileView {
  static {
    __name(this, "HabbiconTileView");
  }
  static TILE_POOL = [];
  static OWNED_BASE_IDLE = 12833703;
  static OWNED_BASE_HOVER = 13492146;
  static OWNED_BASE_ACTIVE = 13952185;
  static OWNED_OUTLINE_IDLE = 10076534;
  static OWNED_OUTLINE_HOVER = 12376223;
  static OWNED_OUTLINE_ACTIVE = 13887677;
  static NOT_OWNED_BASE_IDLE = 14735042;
  static NOT_OWNED_BASE_HOVER = 15261385;
  static NOT_OWNED_BASE_ACTIVE = 15458251;
  static NOT_OWNED_OUTLINE_IDLE = 13944493;
  static NOT_OWNED_OUTLINE_HOVER = 15129800;
  static NOT_OWNED_OUTLINE_ACTIVE = 15392717;
  static NOT_OWNED_COLOR_TRANSFORM = new ColorTransform(0.35, 0.35, 0.35, 0.65, 90, 85, 80, 0);
  _window;
  _controller = null;
  _item = null;
  _onClick = null;
  _hovered = false;
  _active = false;
  _disposed = false;
  constructor(template) {
    this._window = template.clone();
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClicked);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onWindowOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onWindowOut);
  }
  static claim(template) {
    return this.TILE_POOL.length > 0 ? this.TILE_POOL.pop() : new HabbiconTileView(template);
  }
  static release(habbiconTileView) {
    habbiconTileView.recycle();
    this.TILE_POOL.push(habbiconTileView);
  }
  initialize(controller, habbiconEntryModel, onClick) {
    this._controller = controller;
    this._onClick = onClick;
    this._window.visible = true;
    this.refresh(habbiconEntryModel);
  }
  recycle() {
    if (this._window.parent != null) {
      this._window.parent.removeChild(this._window);
    }
    this.clearBitmap();
    this._controller = null;
    this._item = null;
    this._onClick = null;
    this._hovered = false;
    this._active = false;
    this._window.visible = false;
    this.favoriteIcon.visible = false;
    this.claimableIcon.visible = false;
    this.lockedOverlay.visible = false;
    this.updateLook();
  }
  refresh(item) {
    this._item = item;
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(item.habbiconId, false);
    let habbiconBitmap = previewBitmap != null ? previewBitmap.clone() : new BitmapData(40, 40, true, 0);
    this.clearBitmap();
    if (!item.owned && !item.claimable) {
      habbiconBitmap.colorTransform(habbiconBitmap.rect, HabbiconTileView.NOT_OWNED_COLOR_TRANSFORM);
    }
    this.bitmap.bitmap = habbiconBitmap;
    this.bitmap.invalidate();
    this.favoriteIcon.visible = item.owned && item.favorite;
    this.claimableIcon.visible = item.claimable && !item.owned;
    this.lockedOverlay.visible = !item.owned && !item.claimable;
    this.updateLook();
  }
  setActive(active) {
    this._active = active;
    this.updateLook();
  }
  get window() {
    return this._window;
  }
  get item() {
    return this._item;
  }
  dispose() {
    if (!this._disposed) {
      if (this._window.parent != null) {
        this._window.parent.removeChild(this._window);
      }
      this._window.removeEventListener(WindowMouseEvent.CLICK, this.onClicked);
      this._window.removeEventListener(WindowMouseEvent.OVER, this.onWindowOver);
      this._window.removeEventListener(WindowMouseEvent.OUT, this.onWindowOut);
      this.clearBitmap();
      this._window.dispose();
      this._window = null;
      this._controller = null;
      this._item = null;
      this._onClick = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  clearBitmap() {
    if (this.bitmap.bitmap != null) {
      this.bitmap.bitmap.dispose();
      this.bitmap.bitmap = null;
    }
  }
  updateLook() {
    let owned = this._item != null && this._item.owned;
    let baseIdle = owned ? HabbiconTileView.OWNED_BASE_IDLE : HabbiconTileView.NOT_OWNED_BASE_IDLE;
    let baseHover = owned ? HabbiconTileView.OWNED_BASE_HOVER : HabbiconTileView.NOT_OWNED_BASE_HOVER;
    let baseActive = owned ? HabbiconTileView.OWNED_BASE_ACTIVE : HabbiconTileView.NOT_OWNED_BASE_ACTIVE;
    let outlineIdle = owned ? HabbiconTileView.OWNED_OUTLINE_IDLE : HabbiconTileView.NOT_OWNED_OUTLINE_IDLE;
    let outlineHover = owned ? HabbiconTileView.OWNED_OUTLINE_HOVER : HabbiconTileView.NOT_OWNED_OUTLINE_HOVER;
    let outlineActive = owned ? HabbiconTileView.OWNED_OUTLINE_ACTIVE : HabbiconTileView.NOT_OWNED_OUTLINE_ACTIVE;
    this.tileBackground.color = (4278190080 | (this._active ? baseActive : this._hovered ? baseHover : baseIdle)) >>> 0;
    this.tileBorder.color =
      (4278190080 | (this._active ? outlineActive : this._hovered ? outlineHover : outlineIdle)) >>> 0;
  }
  onClicked = __name((event) => {
    this._onClick?.(this);
  }, "onClicked");
  onWindowOver = __name((event) => {
    this._hovered = true;
    this.updateLook();
  }, "onWindowOver");
  onWindowOut = __name((event) => {
    this._hovered = false;
    this.updateLook();
  }, "onWindowOut");
  get bitmap() {
    return this._window.findChildByName("bitmap");
  }
  get favoriteIcon() {
    return this._window.findChildByName("favorite_icon");
  }
  get claimableIcon() {
    return this._window.findChildByName("claimable_icon");
  }
  get lockedOverlay() {
    return this._window.findChildByName("locked_overlay");
  }
  get tileBackground() {
    return this._window.findChildByName("tile_background");
  }
  get tileBorder() {
    return this._window.findChildByName("tile_border");
  }
};
