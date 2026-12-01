var NodeData = class NodeData {
  static {
    __name(this, "NodeData");
  }
  visible;
  icon;
  pageId;
  pageName;
  localization;
  children;
  offerIds;
  constructor(e) {
    this.visible = e.readBoolean();
    this.icon = e.readInteger();
    this.pageId = e.readInteger();
    this.pageName = e.readString();
    this.localization = e.readString();
    this.offerIds = [];
    let t = e.readInteger();
    for (let a = 0; a < t; a++) this.offerIds.push(e.readInteger());
    this.children = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) this.children.push(new NodeData(e));
  }
};
