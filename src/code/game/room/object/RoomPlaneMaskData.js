var RoomPlaneMaskData = class {
  static {
    __name(this, "RoomPlaneMaskData");
  }
  _leftSideLoc;
  _rightSideLoc;
  _leftSideLength;
  _rightSideLength;
  constructor(e, t, r, a) {
    this._leftSideLoc = e;
    this._rightSideLoc = t;
    this._leftSideLength = r;
    this._rightSideLength = a;
  }
  get leftSideLoc() {
    return this._leftSideLoc;
  }
  get rightSideLoc() {
    return this._rightSideLoc;
  }
  get leftSideLength() {
    return this._leftSideLength;
  }
  get rightSideLength() {
    return this._rightSideLength;
  }
};
