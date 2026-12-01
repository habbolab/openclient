var CatalogNodeRenderable = class CatalogNodeRenderable extends CatalogNode {
  static {
    __name(this, "CatalogNodeRenderable");
  }
  static ITEM_SELECTION_COLOR = 4294967295;
  _window = null;
  _childList = null;
  _isOpen = false;
  _active = false;
  _itemNormalColor = 0;
  _itemSelectedEtchingColor = 0;
  _renderDepth = -1;
  constructor(e, t, r, a) {
    super(e, t, r, a);
  }
  get window() {
    return this._window;
  }
  get isOpen() {
    return this._isOpen;
  }
  get visible() {
    return true;
  }
  dispose() {
    if (this._isOpen) {
      this.close();
      this.deactivate();
    }
    this._window = null;
    this._childList = null;
    super.dispose();
  }
  addToList(e) {
    if (this._window == null || this._renderDepth !== this.depth) {
      this.createWindow(this.depth);
      this.setInactiveLook();
    }
    if (this._window != null) {
      e.addListItem(this._window);
      if (this.isBranch) {
        if (this._childList == null) {
          this.createChildList();
        }
        if (this._childList != null) {
          e.addListItem(this._childList);
          this.refreshChildren();
        }
      }
      e.arrangeListItems();
    }
  }
  addSearchResultToList(e, t) {
    if (this._window == null || this._renderDepth !== t) {
      this.createWindow(t);
      this.setInactiveLook();
    }
    if (this._window != null) {
      e.addListItem(this._window);
      e.arrangeListItems();
    }
  }
  removeFromList(e) {
    if (this._window != null) {
      e.removeListItem(this._window);
    }
    if (this._childList != null && this.isBranch) {
      e.removeListItem(this._childList);
    }
  }
  activate() {
    this.setActiveLook();
    this._active = true;
  }
  deactivate() {
    this.setInactiveLook();
    this._active = false;
  }
  open() {
    this.showChildren();
    this._isOpen = true;
    if (this.isBranch && this._window != null) {
      let e = this._window.findChildByTag("DOWNBTN");
      if (e != null) {
        e.style = HabboIconType.TRIANGLE_DOWN;
      }
    }
  }
  close() {
    this.removeChildren();
    this._isOpen = false;
    if (this.isBranch && this._window != null) {
      let e = this._window.findChildByTag("DOWNBTN");
      if (e != null) {
        e.style = HabboIconType.TRIANGLE_RIGHT;
      }
    }
  }
  updateChildListHeight() {
    if (this._childList == null) return;
    this._childList.height = 0;
    for (let t = 0; t < this._childList.numListItems; t++) {
      let r = this._childList.getListItemAt(t);
      if (r?.visible) {
        this._childList.height += r.height;
      }
    }
    (this.parent instanceof CatalogNodeRenderable ? this.parent : null)?.updateChildListHeight();
  }
  get offsetV() {
    return (this._window?.y ?? 0) + 21;
  }
  refreshChildren() {
    if (this._childList != null) {
      this._childList.removeListItems();
      for (let e of this.children) {
        let t = e instanceof CatalogNodeRenderable ? e : null;
        if (t != null && t.visible) {
          t.addToList(this._childList);
          t.setInactiveLook();
        }
      }
      this._childList.arrangeListItems();
    }
  }
  showChildren() {
    if (this._childList == null) {
      this.createChildList();
    }
    if (this._childList == null) return;
    for (let t of this.children)
      if (t.visible && t instanceof CatalogNodeRenderable) {
        t.addToList(this._childList);
      }
    this._childList.visible = true;
    let e = 0;
    for (let t = 0; t < this._childList.numListItems; t++)
      if (this._childList.getListItemAt(t)?.visible) {
        e++;
      }
    this._childList.height = e * 21;
  }
  removeChildren() {
    if (this._childList != null) {
      this._childList.removeListItems();
      this._childList.height = 0;
      this._childList.visible = false;
      this._childList.x = 0;
    }
  }
  createChildList() {
    let e = this.navigator.listTemplate;
    this._childList = e?.clone();
    this.removeChildren();
  }
  createWindow(e) {
    let t = this.navigator;
    this._window?.dispose();
    this._window = null;
    this._renderDepth = e;
    this._window = t.getItemTemplate(e)?.clone();
    if (this._window == null) return;
    let r = this._window.findChildByTag("ITEM_TITLE");
    let a = this._window.findChildByTag("DOWNBTN");
    if (r != null) {
      r.caption = this.localization;
      this._itemNormalColor = r.textColor;
      this._itemSelectedEtchingColor = r.etchingColor;
    }
    let s = this._window.findChildByTag("SELECTION_HILIGHT");
    if (s != null) {
      s.visible = false;
    }
    if (a != null) {
      a.visible = !this.isLeaf;
    }
    let o = this._window.findChildByName("icon");
    if (o != null) {
      o.assetUri = `${t.catalog.imageGalleryHost}${this.iconName}.png`;
    }
    if (
      t.isDeepHierarchy &&
      (this.depth === 1 &&
        (o != null && (o.visible = false),
        this._window.findChildByTag("ITEM_TITLE") && (this._window.findChildByTag("ITEM_TITLE").x = 0)),
      this.depth > 3)
    ) {
      if (o != null) {
        o.visible = true;
        o.x = 15 + 6 * (this.depth - 3);
      }
      let d = this._window.findChildByTag("ITEM_TITLE");
      if (d != null) {
        d.x = 42 + 6 * (this.depth - 3);
      }
    }
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onOut);
    a?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
  }
  onOut = __name(() => {
    if (!this._active) {
      this.setInactiveLook();
    }
  }, "onOut");
  onOver = __name(() => {
    if (!this._active) {
      this.setActiveLook();
    }
  }, "onOver");
  setInactiveLook() {
    if (this._window == null) return;
    let e = this._window.findChildByTag("SELECTION_COLOR");
    if (e != null) {
      e.textColor = this._itemNormalColor;
      e.etchingColor = 0;
    }
    let t = this._window.findChildByTag("SELECTION_HILIGHT");
    if (t != null) {
      t.visible = false;
    }
  }
  setActiveLook() {
    if (this._window == null) return;
    let e = this._window.findChildByTag("SELECTION_COLOR");
    if (e != null) {
      e.textColor = CatalogNodeRenderable.ITEM_SELECTION_COLOR;
      e.etchingColor = this._itemSelectedEtchingColor;
    }
    let t = this._window.findChildByTag("SELECTION_HILIGHT");
    if (t != null) {
      t.visible = true;
    }
  }
  onButtonClicked = __name(() => {
    this.navigator.activateNode(this);
  }, "onButtonClicked");
};
