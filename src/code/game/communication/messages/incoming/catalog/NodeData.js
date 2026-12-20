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
  constructor(wrapper) {
    this.visible = wrapper.readBoolean();
    this.icon = wrapper.readInteger();
    this.pageId = wrapper.readInteger();
    this.pageName = wrapper.readString();
    this.localization = wrapper.readString();
    this.offerIds = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.offerIds.push(wrapper.readInteger());
    this.children = [];
    let childCount = wrapper.readInteger();
    for (let i = 0; i < childCount; i++) this.children.push(new NodeData(wrapper));
  }
};
