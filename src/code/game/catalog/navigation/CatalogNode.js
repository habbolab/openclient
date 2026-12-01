var CatalogNode = class CatalogNode {
  constructor(e, t, r, a) {
    this._navigator = e;
    this._depth = r;
    this._parent = a;
    this._children = [];
    this._offerIds = t.offerIds;
    this._localization = t.localization;
    this._pageId = t.pageId;
    this._pageName = t.pageName;
    this._iconId = t.icon;
  }
  static {
    __name(this, "CatalogNode");
  }
  static ICON_PREFIX = "icon_";
  _children;
  _offerIds;
  _localization = "";
  _pageId = -1;
  _pageName = "";
  _iconId = 0;
  get isOpen() {
    return false;
  }
  get depth() {
    return this._depth;
  }
  get isBranch() {
    return this._children.length > 0;
  }
  get isLeaf() {
    return this._children.length === 0;
  }
  get visible() {
    return false;
  }
  get localization() {
    return this._localization;
  }
  get pageId() {
    return this._pageId;
  }
  get pageName() {
    return this._pageName;
  }
  get children() {
    return this._children;
  }
  get offerIds() {
    return this._offerIds;
  }
  get navigator() {
    return this._navigator;
  }
  get parent() {
    return this._parent;
  }
  set parent(e) {
    this._parent = e;
  }
  dispose() {
    for (let e of this._children) e.dispose();
    this._children = [];
    this._offerIds = [];
    this._parent = null;
    this._pageName = "";
    this._localization = "";
  }
  addChild(e) {
    if (e != null) {
      this._children.push(e);
    }
  }
  activate() {}
  deactivate() {}
  open() {}
  close() {}
  get iconName() {
    return this._iconId < 1 ? "" : `${CatalogNode.ICON_PREFIX}${this._iconId}`;
  }
  get offsetV() {
    return 0;
  }
};
