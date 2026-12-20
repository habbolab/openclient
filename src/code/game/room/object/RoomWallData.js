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
  addWall(e, t, r, a, s) {
    if (this._addDuplicates || this.checkIsNotDuplicate(e, t, r, a, s)) {
      this._corners.push(e);
      this._directions.push(t);
      this._lengths.push(r);
      this._borders.push(a);
      this._leftTurns.push(s);
      this._hideWalls.push(false);
      this._manuallyLeftCut.push(false);
      this._manuallyRightCut.push(false);
      this._count++;
    }
  }
  getCorner(e) {
    return this._corners[e];
  }
  getEndPoint(e) {
    this.calculateWallEndPoints();
    return this._endPoints[e];
  }
  getLength(e) {
    return this._lengths[e];
  }
  getDirection(e) {
    return this._directions[e];
  }
  getBorder(e) {
    return this._borders[e];
  }
  getHideWall(e) {
    return this._hideWalls[e];
  }
  getLeftTurn(e) {
    return this._leftTurns[e];
  }
  getManuallyLeftCut(e) {
    return this._manuallyLeftCut[e];
  }
  getManuallyRightCut(e) {
    return this._manuallyRightCut[e];
  }
  setHideWall(e, t) {
    this._hideWalls[e] = t;
  }
  setLength(e, t) {
    if (t < this._lengths[e]) {
      this._lengths[e] = t;
      this._manuallyRightCut[e] = true;
      this._endPoints = [];
    }
  }
  moveCorner(e, t) {
    if (t > 0 && t < this._lengths[e]) {
      let r = RoomWallData.WALL_DIRECTION_VECTORS[this.getDirection(e)];
      let a = this._corners[e];
      this._corners[e] = new FlashPoint(a.x + t * r.x, a.y + t * r.y);
      this._lengths[e] -= t;
      this._manuallyLeftCut[e] = true;
      this._endPoints = [];
    }
  }
  checkIsNotDuplicate(e, t, r, a, s) {
    for (let i = 0; i < this._count; i++)
      if (
        this._corners[i].x === e.x &&
        this._corners[i].y === e.y &&
        this._directions[i] === t &&
        this._lengths[i] === r &&
        this._borders[i] === a &&
        this._leftTurns[i] === s
      )
        return false;
    return true;
  }
  calculateWallEndPoints() {
    if (this._endPoints.length !== this.count) {
      this._endPoints = [];
      for (let i = 0; i < this.count; i++) {
        let corner = this.getCorner(i);
        let r = RoomWallData.WALL_DIRECTION_VECTORS[this.getDirection(i)];
        let length = this.getLength(i);
        let flashPoint = new FlashPoint(corner.x, corner.y);
        flashPoint.x += r.x * length;
        flashPoint.y += r.y * length;
        this._endPoints.push(flashPoint);
      }
    }
  }
};
