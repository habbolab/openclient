var RoomPlaneParser = class RoomPlaneParser {
  static {
    __name(this, "RoomPlaneParser");
  }
  static FLOOR_THICKNESS = 0.25;
  static WALL_THICKNESS = 0.25;
  static MAX_WALL_ADDITIONAL_HEIGHT = 20;
  static TILE_BLOCKED = -110;
  static TILE_HOLE = -100;
  _tileMatrix = [];
  _tileMatrixOriginal = [];
  _width = 0;
  _height = 0;
  _minX = 0;
  _maxX = 0;
  _minY = 0;
  _maxY = 0;
  _planes = [];
  _temporaryHighlightPlanes = [];
  _wallHeightValue = 3.6;
  _wallThicknessMultiplier = 1;
  _floorThicknessMultiplier = 1;
  _fixedWallHeight = -1;
  _floorHeight = 0;
  _floorHoles;
  _floorHolesInverted;
  _floorHoleMatrix = [];
  _expandedFloorTiles = null;
  constructor() {
    this._floorHoles = new HabboMap();
    this._floorHolesInverted = new HabboMap();
  }
  get minX() {
    return this._minX;
  }
  get maxX() {
    return this._maxX;
  }
  get minY() {
    return this._minY;
  }
  get maxY() {
    return this._maxY;
  }
  get tileMapWidth() {
    return this._width;
  }
  get tileMapHeight() {
    return this._height;
  }
  get planeCount() {
    return this._planes.length;
  }
  get floorHeight() {
    return this._fixedWallHeight !== -1 ? this._fixedWallHeight : this._floorHeight;
  }
  get wallHeight() {
    return this._fixedWallHeight !== -1 ? this._fixedWallHeight + 3.6 : this._wallHeightValue;
  }
  set wallHeight(e) {
    this._wallHeightValue = e < 0 ? 0 : e;
  }
  get wallThicknessMultiplier() {
    return this._wallThicknessMultiplier;
  }
  set wallThicknessMultiplier(e) {
    this._wallThicknessMultiplier = e < 0 ? 0 : e;
  }
  get floorThicknessMultiplier() {
    return this._floorThicknessMultiplier;
  }
  set floorThicknessMultiplier(e) {
    this._floorThicknessMultiplier = e < 0 ? 0 : e;
  }
  dispose() {
    this._planes = [];
    this._temporaryHighlightPlanes = [];
    this._tileMatrix = [];
    this._tileMatrixOriginal = [];
    this._floorHoleMatrix = [];
    this._expandedFloorTiles = null;
    this._floorHoles.dispose();
    this._floorHolesInverted.dispose();
  }
  reset() {
    this._planes = [];
    this._temporaryHighlightPlanes = [];
    this._tileMatrix = [];
    this._tileMatrixOriginal = [];
    this._width = 0;
    this._height = 0;
    this._minX = 0;
    this._maxX = 0;
    this._minY = 0;
    this._maxY = 0;
    this._floorHeight = 0;
    this._floorHoleMatrix = [];
    this._expandedFloorTiles = null;
  }
  initializeTileMap(e, t) {
    let r = Math.max(0, Math.trunc(e));
    let a = Math.max(0, Math.trunc(t));
    this._tileMatrix = [];
    this._tileMatrixOriginal = [];
    this._floorHoleMatrix = [];
    for (let i = 0; i < a; i++) {
      let o = [];
      let d = [];
      let c = [];
      for (let j = 0; j < r; j++) {
        o[j] = RoomPlaneParser.TILE_BLOCKED;
        d[j] = RoomPlaneParser.TILE_BLOCKED;
        c[j] = false;
      }
      this._tileMatrix.push(o);
      this._tileMatrixOriginal.push(d);
      this._floorHoleMatrix.push(c);
    }
    this._width = r;
    this._height = a;
    this._minX = this._width;
    this._maxX = -1;
    this._minY = this._height;
    this._maxY = -1;
    return true;
  }
  setTileHeight(e, t, r) {
    if (e < 0 || e >= this._width || t < 0 || t >= this._height) return false;
    let a = this._tileMatrix[t];
    if (a == null) return false;
    a[e] = r;
    if (r >= 0) {
      if (e < this._minX) {
        this._minX = e;
      }
      if (e > this._maxX) {
        this._maxX = e;
      }
      if (t < this._minY) {
        this._minY = t;
      }
      if (t > this._maxY) {
        this._maxY = t;
      }
    } else {
      if (e === this._minX || e === this._maxX) {
        let s = false;
        for (let i = this._minY; i < this._maxY; i++)
          if (this.getTileHeightInternal(e, i) >= 0) {
            s = true;
            break;
          }
        if (!s) {
          if (e === this._minX) {
            this._minX++;
          }
          if (e === this._maxX) {
            this._maxX--;
          }
        }
      }
      if (t === this._minY || t === this._maxY) {
        let s = false;
        for (let i = this._minX; i < this._maxX; i++)
          if (this.getTileHeight(i, t) >= 0) {
            s = true;
            break;
          }
        if (!s) {
          if (t === this._minY) {
            this._minY++;
          }
          if (t === this._maxY) {
            this._maxY--;
          }
        }
      }
    }
    return true;
  }
  getTileHeight(e, t) {
    if (e < 0 || e >= this._width || t < 0 || t >= this._height) return RoomPlaneParser.TILE_BLOCKED;
    let r = this._tileMatrix[t];
    return Math.abs(r?.[e] ?? RoomPlaneParser.TILE_BLOCKED);
  }
  initializeFromTileData(fixedWallHeight = -1) {
    this._fixedWallHeight = fixedWallHeight;
    for (let i = 0; i < this._height; i++)
      for (let j = 0; j < this._width; j++) {
        if (this._tileMatrixOriginal[i] == null) {
          this._tileMatrixOriginal[i] = [];
        }
        this._tileMatrixOriginal[i][j] = this._tileMatrix[i]?.[j] ?? RoomPlaneParser.TILE_BLOCKED;
      }
    let entranceTile = RoomPlaneParser.findEntranceTile(this._tileMatrix);
    for (let i = 0; i < this._height; i++)
      for (let j = 0; j < this._width; j++)
        if (this._floorHoleMatrix[i]?.[j]) {
          this.setTileHeight(j, i, RoomPlaneParser.TILE_HOLE);
        }
    return this.initialize(entranceTile);
  }
  initializeHighlightArea(e, t, r, a) {
    this.clearHighlightArea();
    if (this._expandedFloorTiles != null) {
      this.extractPlanes(this._expandedFloorTiles, e * 4, t * 4, r * 4, a * 4, true);
    }
  }
  clearHighlightArea() {
    let length = this._temporaryHighlightPlanes.length;
    let t = Math.max(0, this._planes.length - length);
    this._planes = this._planes.slice(0, t);
    this._temporaryHighlightPlanes.length = 0;
    return length;
  }
  initializeFromXML(e) {
    if (e == null) return false;
    this.reset();
    this.resetFloorHoles();
    let r = e.child("tileMap").toArray()[0];
    if (
      r == null ||
      typeof r == "string" ||
      !XMLValidator.checkRequiredAttributes(r, ["width", "height", "wallHeight"])
    )
      return false;
    let a = Number.parseInt(String(r.attribute("width")), 10);
    let s = Number.parseInt(String(r.attribute("height")), 10);
    let o = Number.parseFloat(String(r.attribute("wallHeight")));
    let d = String(r.attribute("fixedWallsHeight"));
    let c = d !== "" ? Number.parseInt(d, 10) : -1;
    this.initializeTileMap(a, s);
    let f = r.child("tileRow").toArray();
    for (let i = 0; i < f.length; i++) {
      let _ = f[i];
      if (_ == null || typeof _ == "string") continue;
      let u = _.child("tile").toArray();
      for (let j = 0; j < u.length; j++) {
        let m = u[j];
        if (m == null || typeof m == "string") continue;
        let v = Number.parseFloat(String(m.attribute("height")));
        this.setTileHeight(j, i, v);
      }
    }
    let l = e.child("holeMap").toArray();
    if (l.length > 0) {
      let b = l[0];
      if (b != null && typeof b != "string") {
        let _ = b.child("hole").toArray();
        for (let u of _)
          if (!(
            u == null ||
            typeof u == "string" ||
            !XMLValidator.checkRequiredAttributes(u, ["id", "x", "y", "width", "height", "invert"])
          )) {
            this.addFloorHole(
              Number.parseInt(String(u.attribute("id")), 10),
              Number.parseInt(String(u.attribute("x")), 10),
              Number.parseInt(String(u.attribute("y")), 10),
              Number.parseInt(String(u.attribute("width")), 10),
              Number.parseInt(String(u.attribute("height")), 10),
              String(u.attribute("invert")) === "true",
            );
          }
        this.initializeHoleMap();
      }
    }
    this.wallHeight = o;
    this.initializeFromTileData(c);
    return true;
  }
  isPlaneTemporaryHighlighter(e) {
    if (e < 0 || e >= this.planeCount) return false;
    let t = this._planes[e];
    return t != null && this._temporaryHighlightPlanes.includes(t);
  }
  getXML() {
    let xmlElement = createXmlElement("roomData");
    let xmlElement2 = createXmlElement("tileMap", {
      width: this._width,
      height: this._height,
      wallHeight: this._wallHeightValue,
      fixedWallsHeight: this._fixedWallHeight,
    });
    for (let i = 0; i < this._height; i++) {
      let xmlElement = createXmlElement("tileRow");
      let o = this._tileMatrixOriginal[i] ?? [];
      for (let j = 0; j < this._width; j++)
        xmlElement.appendChildElement("tile", { height: o[j] ?? RoomPlaneParser.TILE_BLOCKED });
      xmlElement2.appendChild(xmlElement);
    }
    let xmlElement3 = createXmlElement("holeMap");
    for (let i = 0; i < this._floorHoles.length; i++) {
      let withIndex = this._floorHoles.getWithIndex(i);
      let key = this._floorHoles.getKey(i);
      if (withIndex != null && key != null) {
        xmlElement3.appendChildElement("hole", {
          id: key,
          x: withIndex.x,
          y: withIndex.y,
          width: withIndex.width,
          height: withIndex.height,
          invert: false,
        });
      }
    }
    for (let i = 0; i < this._floorHolesInverted.length; i++) {
      let withIndex = this._floorHolesInverted.getWithIndex(i);
      let key = this._floorHolesInverted.getKey(i);
      if (withIndex != null && key != null) {
        xmlElement3.appendChildElement("hole", {
          id: key,
          x: withIndex.x,
          y: withIndex.y,
          width: withIndex.width,
          height: withIndex.height,
          invert: true,
        });
      }
    }
    xmlElement.appendChild(xmlElement2);
    xmlElement.appendChild(xmlElement3);
    xmlElement.appendChildElement("dimensions", { minX: this.minX, maxX: this.maxX, minY: this.minY, maxY: this.maxY });
    return xmlElement;
  }
  getPlaneLocation(e) {
    return this.getPlane(e)?.loc ?? null;
  }
  getPlaneNormal(e) {
    return this.getPlane(e)?.normal ?? null;
  }
  getPlaneLeftSide(e) {
    return this.getPlane(e)?.leftSide ?? null;
  }
  getPlaneRightSide(e) {
    return this.getPlane(e)?.rightSide ?? null;
  }
  getPlaneNormalDirection(e) {
    return this.getPlane(e)?.normalDirection ?? null;
  }
  getPlaneSecondaryNormals(e) {
    let plane = this.getPlane(e);
    if (plane == null) return null;
    let r = [];
    for (let i = 0; i < plane.secondaryNormalCount; i++) {
      let secondaryNormal = plane.getSecondaryNormal(i);
      if (secondaryNormal != null) {
        r.push(secondaryNormal);
      }
    }
    return r;
  }
  getPlaneType(e) {
    return this.getPlane(e)?.type ?? RoomPlaneData.PLANE_UNDEFINED;
  }
  getPlaneMaskCount(e) {
    return this.getPlane(e)?.maskCount ?? 0;
  }
  getPlaneMaskLeftSideLoc(e, t) {
    return this.getPlane(e)?.getMaskLeftSideLoc(t) ?? -1;
  }
  getPlaneMaskRightSideLoc(e, t) {
    return this.getPlane(e)?.getMaskRightSideLoc(t) ?? -1;
  }
  getPlaneMaskLeftSideLength(e, t) {
    return this.getPlane(e)?.getMaskLeftSideLength(t) ?? -1;
  }
  getPlaneMaskRightSideLength(e, t) {
    return this.getPlane(e)?.getMaskRightSideLength(t) ?? -1;
  }
  addFloorHole(e, t, r, a, s, o = false) {
    this.removeFloorHole(e);
    let roomFloorHole = new RoomFloorHole(t, r, a, s);
    if (o) {
      this._floorHolesInverted.add(e, roomFloorHole);
    } else {
      this._floorHoles.add(e, roomFloorHole);
    }
  }
  removeFloorHole(e) {
    this._floorHoles.remove(e);
    this._floorHolesInverted.remove(e);
  }
  resetFloorHoles() {
    this._floorHoles.reset();
    this._floorHolesInverted.reset();
  }
  getTileHeightOriginal(e, t) {
    return e < 0 || e >= this._width || t < 0 || t >= this._height
      ? RoomPlaneParser.TILE_BLOCKED
      : this._floorHoleMatrix[t]?.[e]
        ? RoomPlaneParser.TILE_HOLE
        : (this._tileMatrixOriginal[t]?.[e] ?? RoomPlaneParser.TILE_BLOCKED);
  }
  getTileHeightInternal(e, t) {
    return e < 0 || e >= this._width || t < 0 || t >= this._height
      ? RoomPlaneParser.TILE_BLOCKED
      : (this._tileMatrix[t]?.[e] ?? RoomPlaneParser.TILE_BLOCKED);
  }
  initialize(e) {
    let t = 0;
    if (e != null) {
      t = this.getTileHeight(e.x, e.y);
      this.setTileHeight(e.x, e.y, RoomPlaneParser.TILE_BLOCKED);
    }
    this._floorHeight = RoomPlaneParser.getMaxTileHeight(this._tileMatrix);
    this.createWallPlanes();
    let r = this._tileMatrix.map((a) => a.slice());
    RoomPlaneParser.padHeightMap(r);
    RoomPlaneParser.addTileTypes(r);
    RoomPlaneParser.unpadHeightMap(r);
    this._expandedFloorTiles = RoomPlaneParser.expandFloorTiles(r);
    this.extractPlanes(this._expandedFloorTiles);
    if (e != null) {
      this.setTileHeight(e.x, e.y, t);
      this.addFloor(
        new Vector3d(e.x + 0.5, e.y + 0.5, t),
        new Vector3d(-1, 0, 0),
        new Vector3d(0, -1, 0),
        false,
        false,
        false,
        false,
      );
    }
    return true;
  }
  static getMaxTileHeight(e) {
    let t = 0;
    for (let r of e)
      for (let a of r)
        if (a > t) {
          t = a;
        }
    return t;
  }
  static findEntranceTile(e) {
    if (e == null || e.length === 0) return null;
    let t = [];
    for (let i = 0; i < e.length; i++) {
      let a = e[i];
      if (a == null || a.length === 0) return null;
      for (let j = 0; j < a.length; j++)
        if ((a[j] ?? RoomPlaneParser.TILE_BLOCKED) >= 0) {
          t.push(j);
          break;
        }
      if (t.length < i + 1) {
        t.push(a.length + 1);
      }
    }
    for (let i = 1; i < t.length - 1; i++) {
      let a = Math.trunc(t[i] ?? 0);
      let s = Math.trunc(t[i - 1] ?? 0);
      let o = Math.trunc(t[i + 1] ?? 0);
      if (a <= s - 1 && a <= o - 1) return new FlashPoint(a, i);
    }
    return null;
  }
  generateWallData(e, t) {
    let roomWallData = new RoomWallData();
    let a = [
      this.extractTopWall.bind(this),
      this.extractRightWall.bind(this),
      this.extractBottomWall.bind(this),
      this.extractLeftWall.bind(this),
    ];
    let s = 0;
    let o = new FlashPoint(e.x, e.y);
    let d = 0;
    for (; d++ < 1e3;) {
      let c = false;
      let f = false;
      let l = s;
      if (o.x < this.minX || o.x > this.maxX || o.y < this.minY || o.y > this.maxY) {
        c = true;
      }
      let b = a[s]?.(o, t) ?? null;
      if (b == null) return null;
      let _ = Math.abs(b.x - o.x) + Math.abs(b.y - o.y);
      if (o.x === b.x || o.y === b.y) {
        s = (s - 1 + a.length) % a.length;
        _ += 1;
        f = true;
      } else {
        s = (s + 1) % a.length;
        _ -= 1;
      }
      roomWallData.addWall(o, l, _, c, f);
      if (b.x === e.x && b.y === e.y && (b.x !== o.x || b.y !== o.y)) break;
      o = b;
    }
    return roomWallData.count === 0 ? null : roomWallData;
  }
  hidePeninsulaWallChains(roomWallData) {
    let t = 0;
    for (; t < roomWallData.count;) {
      let r = t;
      let a = t;
      let s = 0;
      let o = false;
      for (; t < roomWallData.count && !roomWallData.getBorder(t);) {
        if (roomWallData.getLeftTurn(t)) {
          s++;
        } else {
          if (s > 0) {
            s--;
          }
        }
        if (s > 1) {
          o = true;
        }
        a = t;
        t++;
      }
      if (o) for (let j = r; j <= a; j++) roomWallData.setHideWall(j, true);
      t++;
    }
  }
  updateWallsNextToHoles(roomWallData) {
    for (let i = 0; i < roomWallData.count; i++) {
      if (roomWallData.getHideWall(i)) continue;
      let corner = roomWallData.getCorner(i);
      let direction = roomWallData.getDirection(i);
      let length = roomWallData.getLength(i);
      let o = RoomWallData.WALL_DIRECTION_VECTORS[direction];
      let d = RoomWallData.WALL_NORMAL_VECTORS[direction];
      let c = 0;
      for (let j = 0; j < length; j++)
        if (
          this.getTileHeightInternal(corner.x + j * o.x - d.x, corner.y + j * o.y - d.y) === RoomPlaneParser.TILE_HOLE
        ) {
          if (j > 0 && c === 0) {
            roomWallData.setLength(i, j);
            break;
          }
          c++;
        } else if (c > 0) {
          roomWallData.moveCorner(i, c);
          break;
        }
      if (c === length) {
        roomWallData.setHideWall(i, true);
      }
    }
  }
  resolveOriginalWallIndex(e, t, roomWallData) {
    let a = Math.min(e.y, t.y);
    let s = Math.max(e.y, t.y);
    let o = Math.min(e.x, t.x);
    let d = Math.max(e.x, t.x);
    for (let i = 0; i < roomWallData.count; i++) {
      let corner = roomWallData.getCorner(i);
      let endPoint = roomWallData.getEndPoint(i);
      if (e.x === t.x) {
        if (corner.x === e.x && endPoint.x === e.x) {
          let b = Math.min(corner.y, endPoint.y);
          let _ = Math.max(corner.y, endPoint.y);
          if (b <= a && s <= _) return i;
        }
      } else if (e.y === t.y && corner.y === e.y && endPoint.y === e.y) {
        let b = Math.min(corner.x, endPoint.x);
        let _ = Math.max(corner.x, endPoint.x);
        if (b <= o && d <= _) return i;
      }
    }
    return -1;
  }
  hideOriginallyHiddenWalls(e, t) {
    for (let i = 0; i < e.count; i++) {
      if (e.getHideWall(i)) continue;
      let corner = e.getCorner(i);
      let flashPoint = new FlashPoint(corner.x, corner.y);
      let o = RoomWallData.WALL_DIRECTION_VECTORS[e.getDirection(i)];
      let length = e.getLength(i);
      flashPoint.x += o.x * length;
      flashPoint.y += o.y * length;
      let c = this.resolveOriginalWallIndex(corner, flashPoint, t);
      if (c >= 0) {
        if (t.getHideWall(c)) {
          e.setHideWall(i, true);
        }
      } else {
        e.setHideWall(i, true);
      }
    }
  }
  checkWallHiding(e, t) {
    this.hidePeninsulaWallChains(t);
    this.updateWallsNextToHoles(e);
    this.hideOriginallyHiddenWalls(e, t);
  }
  addWalls(e, t) {
    let count = e.count;
    let count2 = t.count;
    for (let i = 0; i < count; i++) {
      if (e.getHideWall(i)) continue;
      let corner = e.getCorner(i);
      let direction = e.getDirection(i);
      let length = e.getLength(i);
      let f = RoomWallData.WALL_DIRECTION_VECTORS[direction];
      let l = RoomWallData.WALL_NORMAL_VECTORS[direction];
      let b = -1;
      for (let j = 0; j < length; j++) {
        let tileHeightInternal = this.getTileHeightInternal(corner.x + j * f.x + l.x, corner.y + j * f.y + l.y);
        if (tileHeightInternal >= 0 && (tileHeightInternal < b || b < 0)) {
          b = tileHeightInternal;
        }
      }
      let _ = new Vector3d(corner.x, corner.y, b);
      _ = Vector3d.sum(_, Vector3d.product(l, 0.5));
      _ = Vector3d.sum(_, Vector3d.product(f, -0.5));
      let u = this.wallHeight + Math.min(RoomPlaneParser.MAX_WALL_ADDITIONAL_HEIGHT, this.floorHeight) - b;
      let p = Vector3d.product(f, -length);
      let vector3d = new Vector3d(0, 0, u);
      _ = Vector3d.dif(_, p);
      let v = this.resolveOriginalWallIndex(corner, e.getEndPoint(i), t);
      let w = v >= 0 ? t.getDirection((v + 1) % count2) : e.getDirection((i + 1) % count);
      let I = v >= 0 ? t.getDirection((v - 1 + count2) % count2) : e.getDirection((i - 1 + count) % count);
      let C = null;
      if ((w - direction + 4) % 4 === 3) {
        C = RoomWallData.WALL_NORMAL_VECTORS[w];
      } else {
        if ((direction - I + 4) % 4 === 3) {
          C = RoomWallData.WALL_NORMAL_VECTORS[I];
        }
      }
      let leftTurn = e.getLeftTurn(i);
      let leftTurn2 = e.getLeftTurn((i - 1 + count) % count);
      let hideWall = e.getHideWall((i + 1) % count);
      let manuallyLeftCut = e.getManuallyLeftCut(i);
      let manuallyRightCut = e.getManuallyRightCut(i);
      this.addWall(_, p, vector3d, C, !leftTurn2 || manuallyLeftCut, !leftTurn || manuallyRightCut, !hideWall);
    }
  }
  createWallPlanes() {
    if (this._tileMatrix.length === 0) return false;
    for (let d of this._tileMatrix) if (d == null || d.length === 0) return false;
    let e = Math.min(
      RoomPlaneParser.MAX_WALL_ADDITIONAL_HEIGHT,
      this._fixedWallHeight !== -1 ? this._fixedWallHeight : RoomPlaneParser.getMaxTileHeight(this._tileMatrix),
    );
    let minX = this.minX;
    let r = this.minY;
    for (r = this.minY; r <= this.maxY; r++)
      if (this.getTileHeightInternal(minX, r) > RoomPlaneParser.TILE_HOLE) {
        r--;
        break;
      }
    if (r > this.maxY) return false;
    let flashPoint = new FlashPoint(minX, r);
    let s = this.generateWallData(flashPoint, true);
    let o = this.generateWallData(flashPoint, false);
    if (s != null && o != null) {
      this.checkWallHiding(s, o);
      this.addWalls(s, o);
    }
    for (let i = 0; i < this.tileMapHeight; i++)
      for (let j = 0; j < this.tileMapWidth; j++)
        if (this.getTileHeightInternal(j, i) < 0) {
          this.setTileHeight(j, i, -(e + this.wallHeight));
        }
    return true;
  }
  extractTopWall(e, t) {
    if (e == null) return null;
    let r = 1;
    let a = t ? RoomPlaneParser.TILE_HOLE : RoomPlaneParser.TILE_BLOCKED;
    for (; r < 1e3;) {
      if (this.getTileHeightInternal(e.x + r, e.y) > a) return new FlashPoint(e.x + r - 1, e.y);
      if (this.getTileHeightInternal(e.x + r, e.y + 1) <= a) return new FlashPoint(e.x + r, e.y + 1);
      r++;
    }
    return null;
  }
  extractRightWall(e, t) {
    if (e == null) return null;
    let r = 1;
    let a = t ? RoomPlaneParser.TILE_HOLE : RoomPlaneParser.TILE_BLOCKED;
    for (; r < 1e3;) {
      if (this.getTileHeightInternal(e.x, e.y + r) > a) return new FlashPoint(e.x, e.y + r - 1);
      if (this.getTileHeightInternal(e.x - 1, e.y + r) <= a) return new FlashPoint(e.x - 1, e.y + r);
      r++;
    }
    return null;
  }
  extractBottomWall(e, t) {
    if (e == null) return null;
    let r = 1;
    let a = t ? RoomPlaneParser.TILE_HOLE : RoomPlaneParser.TILE_BLOCKED;
    for (; r < 1e3;) {
      if (this.getTileHeightInternal(e.x - r, e.y) > a) return new FlashPoint(e.x - (r - 1), e.y);
      if (this.getTileHeightInternal(e.x - r, e.y - 1) <= a) return new FlashPoint(e.x - r, e.y - 1);
      r++;
    }
    return null;
  }
  extractLeftWall(e, t) {
    if (e == null) return null;
    let r = 1;
    let a = t ? RoomPlaneParser.TILE_HOLE : RoomPlaneParser.TILE_BLOCKED;
    for (; r < 1e3;) {
      if (this.getTileHeightInternal(e.x, e.y - r) > a) return new FlashPoint(e.x, e.y - (r - 1));
      if (this.getTileHeightInternal(e.x + 1, e.y - r) <= a) return new FlashPoint(e.x + 1, e.y - r);
      r++;
    }
    return null;
  }
  addWall(e, t, r, a, s, o, d) {
    this.addPlane(RoomPlaneData.PLANE_WALL, e, t, r, [a]);
    this.addPlane(RoomPlaneData.PLANE_LANDSCAPE, e, t, r, [a]);
    let c = RoomPlaneParser.WALL_THICKNESS * this._wallThicknessMultiplier;
    let f = RoomPlaneParser.FLOOR_THICKNESS * this._floorThicknessMultiplier;
    let l = Vector3d.crossProduct(t, r);
    if (l == null || l.length === 0) return;
    let b = Vector3d.product(l, (1 / l.length) * -c);
    this.addPlane(RoomPlaneData.PLANE_WALL, Vector3d.sum(e, r), t, b, [l, a]);
    if (s) {
      this.addPlane(
        RoomPlaneData.PLANE_WALL,
        Vector3d.sum(Vector3d.sum(e, t), r),
        Vector3d.product(r, -(r.length + f) / r.length),
        b,
        [l, a],
      );
    }
    if (
      o &&
      (this.addPlane(
        RoomPlaneData.PLANE_WALL,
        Vector3d.sum(e, Vector3d.product(r, -f / r.length)),
        Vector3d.product(r, (r.length + f) / r.length),
        b,
        [l, a],
      ),
      d)
    ) {
      let _ = Vector3d.product(t, c / t.length);
      this.addPlane(RoomPlaneData.PLANE_WALL, Vector3d.sum(Vector3d.sum(e, r), Vector3d.product(_, -1)), _, b, [
        l,
        t,
        a,
      ]);
    }
  }
  addFloor(e, t, r, a, s, o, d, c = false) {
    if (this.addPlane(RoomPlaneData.PLANE_FLOOR, e, t, r, null, c) == null) return;
    let l = RoomPlaneParser.FLOOR_THICKNESS * this._floorThicknessMultiplier;
    let vector3d = new Vector3d(0, 0, l);
    let _ = Vector3d.dif(e, vector3d);
    if (o) {
      this.addPlane(RoomPlaneData.PLANE_FLOOR, _, t, vector3d, null, c);
    }
    if (d) {
      this.addPlane(
        RoomPlaneData.PLANE_FLOOR,
        Vector3d.sum(_, Vector3d.sum(t, r)),
        Vector3d.product(t, -1),
        vector3d,
        null,
        c,
      );
    }
    if (a) {
      this.addPlane(RoomPlaneData.PLANE_FLOOR, Vector3d.sum(_, r), Vector3d.product(r, -1), vector3d, null, c);
    }
    if (s) {
      this.addPlane(RoomPlaneData.PLANE_FLOOR, Vector3d.sum(_, t), r, vector3d, null, c);
    }
  }
  addPlane(e, t, r, a, s = null, o = false) {
    if (r.length === 0 || a.length === 0) return null;
    let roomPlaneData = new RoomPlaneData(e, t, r, a, s);
    this._planes.push(roomPlaneData);
    if (o) {
      this._temporaryHighlightPlanes.push(roomPlaneData);
    }
    return roomPlaneData;
  }
  getPlane(e) {
    return e < 0 || e >= this.planeCount ? null : (this._planes[e] ?? null);
  }
  initializeHoleMap() {
    let e = this._floorHolesInverted.length > 0;
    for (let i = 0; i < this._height; i++) {
      let r = this._floorHoleMatrix[i];
      if (r != null) for (let j = 0; j < this._width; j++) r[j] = e;
    }
    for (let i = 0; i < this._floorHolesInverted.length; i++)
      this.initializeHole(this._floorHolesInverted.getWithIndex(i), true);
    for (let i = 0; i < this._floorHoles.length; i++) this.initializeHole(this._floorHoles.getWithIndex(i));
  }
  initializeHole(roomFloorHole, t = false) {
    if (roomFloorHole == null) return;
    let r = roomFloorHole.x;
    let a = roomFloorHole.x + roomFloorHole.width - 1;
    let s = roomFloorHole.y;
    let o = roomFloorHole.y + roomFloorHole.height - 1;
    r = r < 0 ? 0 : r;
    a = a >= this._width ? this._width - 1 : a;
    s = s < 0 ? 0 : s;
    o = o >= this._height ? this._height - 1 : o;
    for (let i = s; i <= o; i++) {
      let c = this._floorHoleMatrix[i];
      if (c != null) for (let j = r; j <= a; j++) c[j] = !t;
    }
  }
  extractPlanes(e, t = 0, r = 0, a = -1, s = -1, o = false) {
    let length = e.length;
    let length2 = e[0]?.length ?? 0;
    let f = s === -1 ? length : Math.min(length, r + s);
    let l = a === -1 ? length2 : Math.min(length2, t + a);
    let b = Array.from({ length: f }, () => Array(l).fill(false));
    for (let i = r; i < f; i++)
      for (let j = t; j < l; j++) {
        let p = e[i]?.[j] ?? RoomPlaneParser.TILE_BLOCKED;
        if (p < 0 || b[i]?.[j]) continue;
        let m;
        let v;
        let w = j === 0 || e[i]?.[j - 1] !== p;
        let I = i === 0 || e[i - 1]?.[j] !== p;
        let C;
        let W = false;
        for (m = j + 1; m < l && !(e[i]?.[m] !== p || b[i]?.[m] || (i > 0 && (e[i - 1]?.[m] === p) === I)); m++);
        C = m === length2 || e[i]?.[m] !== p;
        let T = false;
        for (
          v = i + 1;
          v <= f &&
          !T &&
          ((W = v === length || e[v]?.[j] !== p),
          (T = v === f || W || (j > 0 && (e[v]?.[j - 1] === p) === w) || (m < length2 && (e[v]?.[m] === p) === C)),
          v !== length);
          v++
        ) {
          for (let X = j; X < m; X++)
            if ((e[v]?.[X] === p) === W) {
              T = true;
              m = X;
              break;
            }
          if (T) break;
        }
        W ||= v === length;
        C = m === length2 || e[i]?.[m] !== p;
        for (let k = i; k < v; k++)
          for (let Y = j; Y < m; Y++)
            if (b[k] != null) {
              b[k][Y] = true;
            }
        let k = j / 4 - 0.5;
        let S = i / 4 - 0.5;
        let V = (m - j) / 4;
        let z = (v - i) / 4;
        this.addFloor(new Vector3d(k + V, S + z, p / 4), new Vector3d(-V, 0, 0), new Vector3d(0, -z, 0), C, w, W, I, o);
      }
  }
  static expandFloorTiles(e) {
    let length = e.length;
    let length2 = e[0]?.length ?? 0;
    let a = Array.from({ length: length * 4 }, () => Array(length2 * 4).fill(0));
    let s = 0;
    for (let i = 0; i < length; i++) {
      let d = 0;
      for (let j = 0; j < length2; j++) {
        let f = e[i]?.[j] ?? RoomPlaneParser.TILE_BLOCKED;
        if (f < 0 || f <= 255)
          for (let k = 0; k < 4; k++) for (let b = 0; b < 4; b++) a[s + k][d + b] = f < 0 ? f : f * 4;
        else {
          let l = (f & 255) * 4;
          let b = l + ((f >> 11) & 1) * 3;
          let _ = l + ((f >> 10) & 1) * 3;
          let u = l + ((f >> 9) & 1) * 3;
          let p = l + ((f >> 8) & 1) * 3;
          for (let k = 0; k < 3; k++) {
            let v = k + 1;
            a[s][d + k] = (b * (3 - k) + _ * k) / 3;
            a[s + 3][d + v] = (u * (3 - v) + p * v) / 3;
            a[s + v][d] = (b * (3 - v) + u * v) / 3;
            a[s + k][d + 3] = (_ * (3 - k) + p * k) / 3;
          }
          a[s + 1][d + 1] = b > l ? l + 2 : l + 1;
          a[s + 1][d + 2] = _ > l ? l + 2 : l + 1;
          a[s + 2][d + 1] = u > l ? l + 2 : l + 1;
          a[s + 2][d + 2] = p > l ? l + 2 : l + 1;
        }
        d += 4;
      }
      s += 4;
    }
    return a;
  }
  static addTileTypes(e) {
    let t = e.length - 1;
    let r = (e[0]?.length ?? 1) - 1;
    for (let i = 1; i < t; i++)
      for (let j = 1; j < r; j++) {
        let o = e[i]?.[j] ?? RoomPlaneParser.TILE_BLOCKED;
        if (o < 0) continue;
        let d = (e[i - 1]?.[j - 1] ?? 0) & 255;
        let c = (e[i - 1]?.[j] ?? 0) & 255;
        let f = (e[i - 1]?.[j + 1] ?? 0) & 255;
        let l = (e[i]?.[j - 1] ?? 0) & 255;
        let b = (e[i]?.[j + 1] ?? 0) & 255;
        let _ = (e[i + 1]?.[j - 1] ?? 0) & 255;
        let u = (e[i + 1]?.[j] ?? 0) & 255;
        let p = (e[i + 1]?.[j + 1] ?? 0) & 255;
        let m = o + 1;
        let v =
          (d === m || c === m || l === m ? 8 : 0) |
          (f === m || c === m || b === m ? 4 : 0) |
          (_ === m || u === m || l === m ? 2 : 0) |
          (p === m || u === m || b === m ? 1 : 0);
        if (v === 15) {
          v = 0;
        }
        e[i][j] = o | (v << 8);
      }
  }
  static unpadHeightMap(e) {
    e.shift();
    e.pop();
    for (let t of e) {
      t.shift();
      t.pop();
    }
  }
  static padHeightMap(e) {
    for (let s of e) {
      s.push(RoomPlaneParser.TILE_BLOCKED);
      s.unshift(RoomPlaneParser.TILE_BLOCKED);
    }
    let length = e[0]?.length ?? 0;
    let r = Array(length).fill(RoomPlaneParser.TILE_BLOCKED);
    let a = Array(length).fill(RoomPlaneParser.TILE_BLOCKED);
    e.push(a);
    e.unshift(r);
  }
};
