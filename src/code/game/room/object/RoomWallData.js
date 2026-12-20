var RoomWallData = class RoomWallData {
  static {
    __name(this, "RoomWallData");
  }
  static WALL_DIRECTION_VECTORS = [
    new Vector3d(1, 0, 0),
    new Vector3d(0, 1, 0),
    new Vector3d(-1, 0, 0),
    new Vector3d(0, -1, 0),
  ];
  static WALL_NORMAL_VECTORS = [
    new Vector3d(0, 1, 0),
    new Vector3d(-1, 0, 0),
    new Vector3d(0, -1, 0),
    new Vector3d(1, 0, 0),
  ];
  _corners = [];
  _endPoints = [];
  _directions = [];
  _lengths = [];
  _leftTurns = [];
  _borders = [];
  _hideWalls = [];
  _manuallyLeftCut = [];
  _manuallyRightCut = [];
  _addDuplicates = false;
  _count = 0;
  get count() {
    return this._count;
  }
  addWall(corner, direction, length, border, leftTurn) {
    if (this._addDuplicates || this.checkIsNotDuplicate(corner, direction, length, border, leftTurn)) {
      this._corners.push(corner);
      this._directions.push(direction);
      this._lengths.push(length);
      this._borders.push(border);
      this._leftTurns.push(leftTurn);
      this._hideWalls.push(false);
      this._manuallyLeftCut.push(false);
      this._manuallyRightCut.push(false);
      this._count++;
    }
  }
  getCorner(index) {
    return this._corners[index];
  }
  getEndPoint(index) {
    this.calculateWallEndPoints();
    return this._endPoints[index];
  }
  getLength(index) {
    return this._lengths[index];
  }
  getDirection(index) {
    return this._directions[index];
  }
  getBorder(index) {
    return this._borders[index];
  }
  getHideWall(index) {
    return this._hideWalls[index];
  }
  getLeftTurn(index) {
    return this._leftTurns[index];
  }
  getManuallyLeftCut(index) {
    return this._manuallyLeftCut[index];
  }
  getManuallyRightCut(index) {
    return this._manuallyRightCut[index];
  }
  setHideWall(index, hidden) {
    this._hideWalls[index] = hidden;
  }
  setLength(index, length) {
    if (length < this._lengths[index]) {
      this._lengths[index] = length;
      this._manuallyRightCut[index] = true;
      this._endPoints = [];
    }
  }
  moveCorner(index, distance) {
    if (distance > 0 && distance < this._lengths[index]) {
      let directionVector = RoomWallData.WALL_DIRECTION_VECTORS[this.getDirection(index)];
      let corner = this._corners[index];
      this._corners[index] = new FlashPoint(
        corner.x + distance * directionVector.x,
        corner.y + distance * directionVector.y,
      );
      this._lengths[index] -= distance;
      this._manuallyLeftCut[index] = true;
      this._endPoints = [];
    }
  }
  checkIsNotDuplicate(corner, direction, length, border, leftTurn) {
    for (let i = 0; i < this._count; i++)
      if (
        this._corners[i].x === corner.x &&
        this._corners[i].y === corner.y &&
        this._directions[i] === direction &&
        this._lengths[i] === length &&
        this._borders[i] === border &&
        this._leftTurns[i] === leftTurn
      )
        return false;
    return true;
  }
  calculateWallEndPoints() {
    if (this._endPoints.length !== this.count) {
      this._endPoints = [];
      for (let i = 0; i < this.count; i++) {
        let corner = this.getCorner(i);
        let directionVector = RoomWallData.WALL_DIRECTION_VECTORS[this.getDirection(i)];
        let length = this.getLength(i);
        let flashPoint = new FlashPoint(corner.x, corner.y);
        flashPoint.x += directionVector.x * length;
        flashPoint.y += directionVector.y * length;
        this._endPoints.push(flashPoint);
      }
    }
  }
};
