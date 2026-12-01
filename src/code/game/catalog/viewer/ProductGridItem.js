var ProductGridItem = class ProductGridItem {
  constructor(e) {
    this._catalog = e;
  }
  static {
    __name(this, "ProductGridItem");
  }
  static GRID_ITEM_BORDER = "bg";
  _view = null;
  _icon = null;
  _imageWide = null;
  _grid = null;
  _disposed = false;
  _mouseDownWindow = null;
  get view() {
    return this._view;
  }
  set view(e) {
    if (e == null) return;
    this._view = e;
    this._view.procedure = this.eventProc;
    this._icon = this._view.findChildByName("image");
    this._imageWide = this._view.findChildByName("image_wide");
    if (this._imageWide != null) {
      let a = this._view.findChildByName("wide_container");
      let s = this._view.findChildByName("small_container");
      if (a != null) {
        a.visible = this.useWideView;
      }
      if (s != null) {
        s.visible = !this.useWideView;
      }
      this._view.width = this.useWideView ? this._view.limits.maxWidth : this._view.limits.minWidth;
    } else this._imageWide = this._icon;
    let t = this._view.findChildByTag("ITEM_HILIGHT");
    if (t != null) {
      t.visible = false;
    }
    let r = this._view.findChildByName("multiContainer");
    if (r != null) {
      r.visible = false;
    }
  }
  set grid(e) {
    this._grid = e;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._grid = null;
      this._icon = null;
      this._imageWide = null;
      this._catalog = null;
      if (this._view != null) {
        this._view.dispose();
        this._view = null;
      }
    }
  }
  get disposed() {
    return this._disposed;
  }
  get catalog() {
    return this._catalog;
  }
  activate() {
    if (this._view == null) return;
    let e = this._view.findChildByTag("ITEM_HILIGHT");
    if (e != null) {
      e.visible = true;
      return;
    }
    let t = this._view.getChildByName(ProductGridItem.GRID_ITEM_BORDER);
    if (t != null) {
      t.style = HabboWindowStyle.DEFAULT;
    }
  }
  deactivate() {
    if (this._view == null) return;
    let e = this._view.findChildByTag("ITEM_HILIGHT");
    if (e != null) {
      e.visible = false;
      return;
    }
    let t = this._view.getChildByName(ProductGridItem.GRID_ITEM_BORDER);
    if (t != null) {
      t.style = HabboWindowStyle.SHINY;
    }
  }
  get useWideView() {
    return false;
  }
  setDraggable(e) {
    if (!e || this._view == null) return;
    let t = this._view;
    if (!(t == null || typeof t.setMouseCursorForState != "function")) {
      t.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.DRAG);
      t.setMouseCursorForState(
        WindowState.WINDOW_STATE_HOVERING | WindowState.WINDOW_STATE_ACTIVE,
        MouseCursorType.DRAG,
      );
    }
  }
  setIconImage(e, t) {
    if (e == null) return;
    let r = this.targetIcon;
    if (r != null && !r.disposed) {
      let a = Math.floor((r.width - e.width) / 2);
      let s = Math.floor((r.height - e.height) / 2);
      if (r.bitmap == null) {
        r.bitmap = new BitmapData(r.width, r.height, true, 16777215);
      } else {
        r.bitmap.fillRect(r.bitmap.rect, 16777215);
      }
      r.bitmap.copyPixels(e, e.rect, new FlashPoint(a, s), null, null, false);
      r.invalidate();
    }
    if (t) {
      e.dispose();
    }
  }
  get targetIcon() {
    return this.useWideView ? this._imageWide : this._icon;
  }
  renderAvatarImage(e, t) {
    let r = this._catalog?.avatarRenderManager_?.createAvatarImage(e, AvatarScaleType.LARGE, null, t);
    if (r == null) return null;
    let a = r.getCroppedImage(AvatarSetType.HEAD, 0.5);
    r.dispose();
    return a;
  }
  eventProc = __name((e, t) => {
    if (e.type === WindowMouseEvent.UP) {
      this._mouseDownWindow = null;
      return;
    }
    if (e.type === WindowMouseEvent.DOWN) {
      if (t == null) return;
      this._grid?.select(this, true);
      this._mouseDownWindow = t;
      return;
    }
    if (e.type === WindowMouseEvent.OUT && this._mouseDownWindow != null && this._mouseDownWindow === t) {
      if (this._grid?.startDragAndDrop(this) ?? false) {
        this._mouseDownWindow = null;
      }
      return;
    }
    if (e.type === WindowMouseEvent.CLICK || e.type === WindowMouseEvent.DOUBLE_CLICK) {
      this._mouseDownWindow = null;
    }
  }, "eventProc");
};
