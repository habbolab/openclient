var NavigatorNodeData = class {
  static {
    __name(this, "NavigatorNodeData");
  }
  _nodeId;
  _nodeName;
  constructor(nodeId, nodeName) {
    this._nodeId = nodeId;
    this._nodeName = nodeName;
  }
  get nodeId() {
    return this._nodeId;
  }
  get nodeName() {
    return this._nodeName;
  }
};
