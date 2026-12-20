var ProductGridItem = class ProductGridItem {
  constructor(catalog) {
    this._catalog = catalog;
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
  set view(view) {
    if (view == null) return;
    this._view = view;
    this._view.procedure = this.eventProc;
    this._icon = this._view.findChildByName("image");
    this._imageWide = this._view.findChildByName("image_wide");
    if (this._imageWide != null) {
      let childByName = this._view.findChildByName("wide_container");
      let childByName2 = this._view.findChildByName("small_container");
      if (childByName != null) {
        childByName.visible = this.useWideView;
      }
      if (childByName2 != null) {
        childByName2.visible = !this.useWideView;
      }
      this._view.width = this.useWideView ? this._view.limits.maxWidth : this._view.limits.minWidth;
    } else this._imageWide = this._icon;
    let childByTag = this._view.findChildByTag("ITEM_HILIGHT");
    if (childByTag != null) {
      childByTag.visible = false;
    }
    let childByName = this._view.findChildByName("multiContainer");
    if (childByName != null) {
      childByName.visible = false;
    }
  }
  set grid(grid) {
    this._grid = grid;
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
    let childByTag = this._view.findChildByTag("ITEM_HILIGHT");
    if (childByTag != null) {
      childByTag.visible = true;
      return;
    }
    let childByName = this._view.getChildByName(ProductGridItem.GRID_ITEM_BORDER);
    if (childByName != null) {
      childByName.style = HabboWindowStyle.DEFAULT;
    }
  }
  deactivate() {
    if (this._view == null) return;
    let childByTag = this._view.findChildByTag("ITEM_HILIGHT");
    if (childByTag != null) {
      childByTag.visible = false;
      return;
    }
    let childByName = this._view.getChildByName(ProductGridItem.GRID_ITEM_BORDER);
    if (childByName != null) {
      childByName.style = HabboWindowStyle.SHINY;
    }
  }
  get useWideView() {
    return false;
  }
  setDraggable(e) {
    if (!e || this._view == null) return;
    let view = this._view;
    if (!(view == null || typeof view.setMouseCursorForState != "function")) {
      view.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.DRAG);
      view.setMouseCursorForState(
        WindowState.WINDOW_STATE_HOVERING | WindowState.WINDOW_STATE_ACTIVE,
        MouseCursorType.DRAG,
      );
    }
  }
  setIconImage(bitmapData, t) {
    if (bitmapData == null) return;
    let targetIcon = this.targetIcon;
    if (targetIcon != null && !targetIcon.disposed) {
      let a = Math.floor((targetIcon.width - bitmapData.width) / 2);
      let s = Math.floor((targetIcon.height - bitmapData.height) / 2);
      if (targetIcon.bitmap == null) {
        targetIcon.bitmap = new BitmapData(targetIcon.width, targetIcon.height, true, 16777215);
      } else {
        targetIcon.bitmap.fillRect(targetIcon.bitmap.rect, 16777215);
      }
      targetIcon.bitmap.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(a, s), null, null, false);
      targetIcon.invalidate();
    }
    if (t) {
      bitmapData.dispose();
    }
  }
  get targetIcon() {
    return this.useWideView ? this._imageWide : this._icon;
  }
  renderAvatarImage(e, unknownIHabboAvatar1) {
    let avatarImage = this._catalog?.avatarRenderManager_?.createAvatarImage(
      e,
      AvatarScaleType.LARGE,
      null,
      unknownIHabboAvatar1,
    );
    if (avatarImage == null) return null;
    let croppedImage = avatarImage.getCroppedImage(AvatarSetType.HEAD, 0.5);
    avatarImage.dispose();
    return croppedImage;
  }
  eventProc = __name((e, mouseDownWindow) => {
    if (e.type === WindowMouseEvent.UP) {
      this._mouseDownWindow = null;
      return;
    }
    if (e.type === WindowMouseEvent.DOWN) {
      if (mouseDownWindow == null) return;
      this._grid?.select(this, true);
      this._mouseDownWindow = mouseDownWindow;
      return;
    }
    if (e.type === WindowMouseEvent.OUT && this._mouseDownWindow != null && this._mouseDownWindow === mouseDownWindow) {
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
