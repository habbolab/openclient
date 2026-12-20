var CatalogNode = class CatalogNode {
  constructor(navigator, nodeData, depth, parent) {
    this._navigator = navigator;
    this._depth = depth;
    this._parent = parent;
    this._children = [];
    this._offerIds = nodeData.offerIds;
    this._localization = nodeData.localization;
    this._pageId = nodeData.pageId;
    this._pageName = nodeData.pageName;
    this._iconId = nodeData.icon;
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
  set parent(parent) {
    this._parent = parent;
  }
  dispose() {
    for (let child of this._children) child.dispose();
    this._children = [];
    this._offerIds = [];
    this._parent = null;
    this._pageName = "";
    this._localization = "";
  }
  addChild(catalogNode) {
    if (catalogNode != null) {
      this._children.push(catalogNode);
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
