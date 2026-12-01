var AbstractAStarNode = class {
  static {
    __name(this, "AbstractAStarNode");
  }
  _nodeDirection8 = null;
  _parentNode = null;
  _nodeCostToGoal = 0;
  _nodeCostFromStart = 0;
  _disposed = false;
  dispose() {
    this._nodeDirection8 = null;
    this._parentNode = null;
    this._nodeCostToGoal = 0;
    this._nodeCostFromStart = 0;
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  get nodeDirection() {
    return this._nodeDirection8;
  }
  set nodeDirection(e) {
    this._nodeDirection8 = e;
  }
  get parentNode() {
    return this._parentNode;
  }
  set parentNode(e) {
    this._parentNode = e;
  }
  get nodeCostToGoal() {
    return this._nodeCostToGoal;
  }
  set nodeCostToGoal(e) {
    this._nodeCostToGoal = e;
  }
  get nodeCostFromStart() {
    return this._nodeCostFromStart;
  }
  set nodeCostFromStart(e) {
    this._nodeCostFromStart = e;
  }
  compareTo(e) {
    let t = this._nodeCostFromStart + this._nodeCostToGoal;
    let r = e._nodeCostFromStart + e._nodeCostToGoal;
    return t < r ? -1 : t > r ? 1 : 0;
  }
  distanceTo(e) {
    return 0;
  }
  directionTo(e) {
    return null;
  }
  getNodeAt(e) {
    return null;
  }
  directionIsBlocked(e, t) {
    return false;
  }
  getPathCost(e, t) {
    return 0;
  }
};
