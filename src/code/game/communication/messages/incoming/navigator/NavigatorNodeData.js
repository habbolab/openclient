var NavigatorNodeData = class {
  static {
    __name(this, "NavigatorNodeData");
  }
  _nodeId;
  _nodeName;
  constructor(e, t) {
    this._nodeId = e;
    this._nodeName = t;
  }
  get nodeId() {
    return this._nodeId;
  }
  get nodeName() {
    return this._nodeName;
  }
};
