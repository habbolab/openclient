var RoomPlaneMaskData = class {
  static {
    __name(this, "RoomPlaneMaskData");
  }
  _leftSideLoc;
  _rightSideLoc;
  _leftSideLength;
  _rightSideLength;
  constructor(leftSideLoc, rightSideLoc, leftSideLength, rightSideLength) {
    this._leftSideLoc = leftSideLoc;
    this._rightSideLoc = rightSideLoc;
    this._leftSideLength = leftSideLength;
    this._rightSideLength = rightSideLength;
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
