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
  set nodeDirection(nodeDirection8) {
    this._nodeDirection8 = nodeDirection8;
  }
  get parentNode() {
    return this._parentNode;
  }
  set parentNode(parentNode) {
    this._parentNode = parentNode;
  }
  get nodeCostToGoal() {
    return this._nodeCostToGoal;
  }
  set nodeCostToGoal(nodeCostToGoal) {
    this._nodeCostToGoal = nodeCostToGoal;
  }
  get nodeCostFromStart() {
    return this._nodeCostFromStart;
  }
  set nodeCostFromStart(nodeCostFromStart) {
    this._nodeCostFromStart = nodeCostFromStart;
  }
  compareTo(abstractAStarNode) {
    let totalCost = this._nodeCostFromStart + this._nodeCostToGoal;
    let otherTotalCost = abstractAStarNode._nodeCostFromStart + abstractAStarNode._nodeCostToGoal;
    return totalCost < otherTotalCost ? -1 : totalCost > otherTotalCost ? 1 : 0;
  }
  distanceTo(iaStarNode) {
    return 0;
  }
  directionTo(iaStarNode) {
    return null;
  }
  getNodeAt(direction8) {
    return null;
  }
  directionIsBlocked(direction8, gameObject) {
    return false;
  }
  getPathCost(direction8, gameObject) {
    return 0;
  }
};
