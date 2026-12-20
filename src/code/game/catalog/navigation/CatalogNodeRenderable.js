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
  constructor(catalogNavigator, nodeData, depth, catalogNode) {
    super(catalogNavigator, nodeData, depth, catalogNode);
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
  addToList(itemListWindow) {
    if (this._window == null || this._renderDepth !== this.depth) {
      this.createWindow(this.depth);
      this.setInactiveLook();
    }
    if (this._window != null) {
      itemListWindow.addListItem(this._window);
      if (this.isBranch) {
        if (this._childList == null) {
          this.createChildList();
        }
        if (this._childList != null) {
          itemListWindow.addListItem(this._childList);
          this.refreshChildren();
        }
      }
      itemListWindow.arrangeListItems();
    }
  }
  addSearchResultToList(itemListWindow, renderDepth) {
    if (this._window == null || this._renderDepth !== renderDepth) {
      this.createWindow(renderDepth);
      this.setInactiveLook();
    }
    if (this._window != null) {
      itemListWindow.addListItem(this._window);
      itemListWindow.arrangeListItems();
    }
  }
  removeFromList(itemListWindow) {
    if (this._window != null) {
      itemListWindow.removeListItem(this._window);
    }
    if (this._childList != null && this.isBranch) {
      itemListWindow.removeListItem(this._childList);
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
      let childByTag = this._window.findChildByTag("DOWNBTN");
      if (childByTag != null) {
        childByTag.style = HabboIconType.TRIANGLE_DOWN;
      }
    }
  }
  close() {
    this.removeChildren();
    this._isOpen = false;
    if (this.isBranch && this._window != null) {
      let childByTag = this._window.findChildByTag("DOWNBTN");
      if (childByTag != null) {
        childByTag.style = HabboIconType.TRIANGLE_RIGHT;
      }
    }
  }
  updateChildListHeight() {
    if (this._childList == null) return;
    this._childList.height = 0;
    for (let i = 0; i < this._childList.numListItems; i++) {
      let item = this._childList.getListItemAt(i);
      if (item?.visible) {
        this._childList.height += item.height;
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
      for (let child of this.children) {
        let renderable = child instanceof CatalogNodeRenderable ? child : null;
        if (renderable != null && renderable.visible) {
          renderable.addToList(this._childList);
          renderable.setInactiveLook();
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
    for (let child of this.children)
      if (child.visible && child instanceof CatalogNodeRenderable) {
        child.addToList(this._childList);
      }
    this._childList.visible = true;
    let visibleCount = 0;
    for (let i = 0; i < this._childList.numListItems; i++)
      if (this._childList.getListItemAt(i)?.visible) {
        visibleCount++;
      }
    this._childList.height = visibleCount * 21;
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
    let listTemplate = this.navigator.listTemplate;
    this._childList = listTemplate?.clone();
    this.removeChildren();
  }
  createWindow(renderDepth) {
    let navigator = this.navigator;
    this._window?.dispose();
    this._window = null;
    this._renderDepth = renderDepth;
    this._window = navigator.getItemTemplate(renderDepth)?.clone();
    if (this._window == null) return;
    let childByTag = this._window.findChildByTag("ITEM_TITLE");
    let childByTag2 = this._window.findChildByTag("DOWNBTN");
    if (childByTag != null) {
      childByTag.caption = this.localization;
      this._itemNormalColor = childByTag.textColor;
      this._itemSelectedEtchingColor = childByTag.etchingColor;
    }
    let childByTag3 = this._window.findChildByTag("SELECTION_HILIGHT");
    if (childByTag3 != null) {
      childByTag3.visible = false;
    }
    if (childByTag2 != null) {
      childByTag2.visible = !this.isLeaf;
    }
    let childByName = this._window.findChildByName("icon");
    if (childByName != null) {
      childByName.assetUri = `${navigator.catalog.imageGalleryHost}${this.iconName}.png`;
    }
    if (
      navigator.isDeepHierarchy &&
      (this.depth === 1 &&
        (childByName != null && (childByName.visible = false),
        this._window.findChildByTag("ITEM_TITLE") && (this._window.findChildByTag("ITEM_TITLE").x = 0)),
      this.depth > 3)
    ) {
      if (childByName != null) {
        childByName.visible = true;
        childByName.x = 15 + 6 * (this.depth - 3);
      }
      let childByTag = this._window.findChildByTag("ITEM_TITLE");
      if (childByTag != null) {
        childByTag.x = 42 + 6 * (this.depth - 3);
      }
    }
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onOut);
    childByTag2?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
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
    let childByTag = this._window.findChildByTag("SELECTION_COLOR");
    if (childByTag != null) {
      childByTag.textColor = this._itemNormalColor;
      childByTag.etchingColor = 0;
    }
    let childByTag2 = this._window.findChildByTag("SELECTION_HILIGHT");
    if (childByTag2 != null) {
      childByTag2.visible = false;
    }
  }
  setActiveLook() {
    if (this._window == null) return;
    let childByTag = this._window.findChildByTag("SELECTION_COLOR");
    if (childByTag != null) {
      childByTag.textColor = CatalogNodeRenderable.ITEM_SELECTION_COLOR;
      childByTag.etchingColor = this._itemSelectedEtchingColor;
    }
    let childByTag2 = this._window.findChildByTag("SELECTION_HILIGHT");
    if (childByTag2 != null) {
      childByTag2.visible = true;
    }
  }
  onButtonClicked = __name(() => {
    this.navigator.activateNode(this);
  }, "onButtonClicked");
};
