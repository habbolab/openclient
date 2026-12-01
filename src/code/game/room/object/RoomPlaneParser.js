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
    for (let s = 0; s < a; s++) {
      let o = [];
      let d = [];
      let c = [];
      for (let f = 0; f < r; f++) {
        o[f] = RoomPlaneParser.TILE_BLOCKED;
        d[f] = RoomPlaneParser.TILE_BLOCKED;
        c[f] = false;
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
        for (let o = this._minY; o < this._maxY; o++)
          if (this.getTileHeightInternal(e, o) >= 0) {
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
        for (let o = this._minX; o < this._maxX; o++)
          if (this.getTileHeight(o, t) >= 0) {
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
  initializeFromTileData(e = -1) {
    this._fixedWallHeight = e;
    for (let r = 0; r < this._height; r++)
      for (let a = 0; a < this._width; a++) {
        if (this._tileMatrixOriginal[r] == null) {
          this._tileMatrixOriginal[r] = [];
        }
        this._tileMatrixOriginal[r][a] = this._tileMatrix[r]?.[a] ?? RoomPlaneParser.TILE_BLOCKED;
      }
    let t = RoomPlaneParser.findEntranceTile(this._tileMatrix);
    for (let r = 0; r < this._height; r++)
      for (let a = 0; a < this._width; a++)
        if (this._floorHoleMatrix[r]?.[a]) {
          this.setTileHeight(a, r, RoomPlaneParser.TILE_HOLE);
        }
    return this.initialize(t);
  }
  initializeHighlightArea(e, t, r, a) {
    this.clearHighlightArea();
    if (this._expandedFloorTiles != null) {
      this.extractPlanes(this._expandedFloorTiles, e * 4, t * 4, r * 4, a * 4, true);
    }
  }
  clearHighlightArea() {
    let e = this._temporaryHighlightPlanes.length;
    let t = Math.max(0, this._planes.length - e);
    this._planes = this._planes.slice(0, t);
    this._temporaryHighlightPlanes.length = 0;
    return e;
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
    for (let b = 0; b < f.length; b++) {
      let _ = f[b];
      if (_ == null || typeof _ == "string") continue;
      let u = _.child("tile").toArray();
      for (let p = 0; p < u.length; p++) {
        let m = u[p];
        if (m == null || typeof m == "string") continue;
        let v = Number.parseFloat(String(m.attribute("height")));
        this.setTileHeight(p, b, v);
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
    let e = createXmlElement("roomData");
    let t = createXmlElement("tileMap", {
      width: this._width,
      height: this._height,
      wallHeight: this._wallHeightValue,
      fixedWallsHeight: this._fixedWallHeight,
    });
    for (let a = 0; a < this._height; a++) {
      let s = createXmlElement("tileRow");
      let o = this._tileMatrixOriginal[a] ?? [];
      for (let d = 0; d < this._width; d++)
        s.appendChildElement("tile", { height: o[d] ?? RoomPlaneParser.TILE_BLOCKED });
      t.appendChild(s);
    }
    let r = createXmlElement("holeMap");
    for (let a = 0; a < this._floorHoles.length; a++) {
      let s = this._floorHoles.getWithIndex(a);
      let o = this._floorHoles.getKey(a);
      if (s != null && o != null) {
        r.appendChildElement("hole", { id: o, x: s.x, y: s.y, width: s.width, height: s.height, invert: false });
      }
    }
    for (let a = 0; a < this._floorHolesInverted.length; a++) {
      let s = this._floorHolesInverted.getWithIndex(a);
      let o = this._floorHolesInverted.getKey(a);
      if (s != null && o != null) {
        r.appendChildElement("hole", { id: o, x: s.x, y: s.y, width: s.width, height: s.height, invert: true });
      }
    }
    e.appendChild(t);
    e.appendChild(r);
    e.appendChildElement("dimensions", { minX: this.minX, maxX: this.maxX, minY: this.minY, maxY: this.maxY });
    return e;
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
    let t = this.getPlane(e);
    if (t == null) return null;
    let r = [];
    for (let a = 0; a < t.secondaryNormalCount; a++) {
      let s = t.getSecondaryNormal(a);
      if (s != null) {
        r.push(s);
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
    let d = new RoomFloorHole(t, r, a, s);
    if (o) {
      this._floorHolesInverted.add(e, d);
    } else {
      this._floorHoles.add(e, d);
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
    for (let r = 0; r < e.length; r++) {
      let a = e[r];
      if (a == null || a.length === 0) return null;
      for (let s = 0; s < a.length; s++)
        if ((a[s] ?? RoomPlaneParser.TILE_BLOCKED) >= 0) {
          t.push(s);
          break;
        }
      if (t.length < r + 1) {
        t.push(a.length + 1);
      }
    }
    for (let r = 1; r < t.length - 1; r++) {
      let a = Math.trunc(t[r] ?? 0);
      let s = Math.trunc(t[r - 1] ?? 0);
      let o = Math.trunc(t[r + 1] ?? 0);
      if (a <= s - 1 && a <= o - 1) return new FlashPoint(a, r);
    }
    return null;
  }
  generateWallData(e, t) {
    let r = new RoomWallData();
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
      r.addWall(o, l, _, c, f);
      if (b.x === e.x && b.y === e.y && (b.x !== o.x || b.y !== o.y)) break;
      o = b;
    }
    return r.count === 0 ? null : r;
  }
  hidePeninsulaWallChains(e) {
    let t = 0;
    for (; t < e.count;) {
      let r = t;
      let a = t;
      let s = 0;
      let o = false;
      for (; t < e.count && !e.getBorder(t);) {
        if (e.getLeftTurn(t)) {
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
      if (o) for (let d = r; d <= a; d++) e.setHideWall(d, true);
      t++;
    }
  }
  updateWallsNextToHoles(e) {
    for (let t = 0; t < e.count; t++) {
      if (e.getHideWall(t)) continue;
      let r = e.getCorner(t);
      let a = e.getDirection(t);
      let s = e.getLength(t);
      let o = RoomWallData.WALL_DIRECTION_VECTORS[a];
      let d = RoomWallData.WALL_NORMAL_VECTORS[a];
      let c = 0;
      for (let f = 0; f < s; f++)
        if (this.getTileHeightInternal(r.x + f * o.x - d.x, r.y + f * o.y - d.y) === RoomPlaneParser.TILE_HOLE) {
          if (f > 0 && c === 0) {
            e.setLength(t, f);
            break;
          }
          c++;
        } else if (c > 0) {
          e.moveCorner(t, c);
          break;
        }
      if (c === s) {
        e.setHideWall(t, true);
      }
    }
  }
  resolveOriginalWallIndex(e, t, r) {
    let a = Math.min(e.y, t.y);
    let s = Math.max(e.y, t.y);
    let o = Math.min(e.x, t.x);
    let d = Math.max(e.x, t.x);
    for (let c = 0; c < r.count; c++) {
      let f = r.getCorner(c);
      let l = r.getEndPoint(c);
      if (e.x === t.x) {
        if (f.x === e.x && l.x === e.x) {
          let b = Math.min(f.y, l.y);
          let _ = Math.max(f.y, l.y);
          if (b <= a && s <= _) return c;
        }
      } else if (e.y === t.y && f.y === e.y && l.y === e.y) {
        let b = Math.min(f.x, l.x);
        let _ = Math.max(f.x, l.x);
        if (b <= o && d <= _) return c;
      }
    }
    return -1;
  }
  hideOriginallyHiddenWalls(e, t) {
    for (let r = 0; r < e.count; r++) {
      if (e.getHideWall(r)) continue;
      let a = e.getCorner(r);
      let s = new FlashPoint(a.x, a.y);
      let o = RoomWallData.WALL_DIRECTION_VECTORS[e.getDirection(r)];
      let d = e.getLength(r);
      s.x += o.x * d;
      s.y += o.y * d;
      let c = this.resolveOriginalWallIndex(a, s, t);
      if (c >= 0) {
        if (t.getHideWall(c)) {
          e.setHideWall(r, true);
        }
      } else {
        e.setHideWall(r, true);
      }
    }
  }
  checkWallHiding(e, t) {
    this.hidePeninsulaWallChains(t);
    this.updateWallsNextToHoles(e);
    this.hideOriginallyHiddenWalls(e, t);
  }
  addWalls(e, t) {
    let r = e.count;
    let a = t.count;
    for (let s = 0; s < r; s++) {
      if (e.getHideWall(s)) continue;
      let o = e.getCorner(s);
      let d = e.getDirection(s);
      let c = e.getLength(s);
      let f = RoomWallData.WALL_DIRECTION_VECTORS[d];
      let l = RoomWallData.WALL_NORMAL_VECTORS[d];
      let b = -1;
      for (let z = 0; z < c; z++) {
        let Y = this.getTileHeightInternal(o.x + z * f.x + l.x, o.y + z * f.y + l.y);
        if (Y >= 0 && (Y < b || b < 0)) {
          b = Y;
        }
      }
      let _ = new Vector3d(o.x, o.y, b);
      _ = Vector3d.sum(_, Vector3d.product(l, 0.5));
      _ = Vector3d.sum(_, Vector3d.product(f, -0.5));
      let u = this.wallHeight + Math.min(RoomPlaneParser.MAX_WALL_ADDITIONAL_HEIGHT, this.floorHeight) - b;
      let p = Vector3d.product(f, -c);
      let m = new Vector3d(0, 0, u);
      _ = Vector3d.dif(_, p);
      let v = this.resolveOriginalWallIndex(o, e.getEndPoint(s), t);
      let w = v >= 0 ? t.getDirection((v + 1) % a) : e.getDirection((s + 1) % r);
      let I = v >= 0 ? t.getDirection((v - 1 + a) % a) : e.getDirection((s - 1 + r) % r);
      let C = null;
      if ((w - d + 4) % 4 === 3) {
        C = RoomWallData.WALL_NORMAL_VECTORS[w];
      } else {
        if ((d - I + 4) % 4 === 3) {
          C = RoomWallData.WALL_NORMAL_VECTORS[I];
        }
      }
      let E = e.getLeftTurn(s);
      let R = e.getLeftTurn((s - 1 + r) % r);
      let k = e.getHideWall((s + 1) % r);
      let S = e.getManuallyLeftCut(s);
      let G = e.getManuallyRightCut(s);
      this.addWall(_, p, m, C, !R || S, !E || G, !k);
    }
  }
  createWallPlanes() {
    if (this._tileMatrix.length === 0) return false;
    for (let d of this._tileMatrix) if (d == null || d.length === 0) return false;
    let e = Math.min(
      RoomPlaneParser.MAX_WALL_ADDITIONAL_HEIGHT,
      this._fixedWallHeight !== -1 ? this._fixedWallHeight : RoomPlaneParser.getMaxTileHeight(this._tileMatrix),
    );
    let t = this.minX;
    let r = this.minY;
    for (r = this.minY; r <= this.maxY; r++)
      if (this.getTileHeightInternal(t, r) > RoomPlaneParser.TILE_HOLE) {
        r--;
        break;
      }
    if (r > this.maxY) return false;
    let a = new FlashPoint(t, r);
    let s = this.generateWallData(a, true);
    let o = this.generateWallData(a, false);
    if (s != null && o != null) {
      this.checkWallHiding(s, o);
      this.addWalls(s, o);
    }
    for (let d = 0; d < this.tileMapHeight; d++)
      for (let c = 0; c < this.tileMapWidth; c++)
        if (this.getTileHeightInternal(c, d) < 0) {
          this.setTileHeight(c, d, -(e + this.wallHeight));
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
    let b = new Vector3d(0, 0, l);
    let _ = Vector3d.dif(e, b);
    if (o) {
      this.addPlane(RoomPlaneData.PLANE_FLOOR, _, t, b, null, c);
    }
    if (d) {
      this.addPlane(
        RoomPlaneData.PLANE_FLOOR,
        Vector3d.sum(_, Vector3d.sum(t, r)),
        Vector3d.product(t, -1),
        b,
        null,
        c,
      );
    }
    if (a) {
      this.addPlane(RoomPlaneData.PLANE_FLOOR, Vector3d.sum(_, r), Vector3d.product(r, -1), b, null, c);
    }
    if (s) {
      this.addPlane(RoomPlaneData.PLANE_FLOOR, Vector3d.sum(_, t), r, b, null, c);
    }
  }
  addPlane(e, t, r, a, s = null, o = false) {
    if (r.length === 0 || a.length === 0) return null;
    let d = new RoomPlaneData(e, t, r, a, s);
    this._planes.push(d);
    if (o) {
      this._temporaryHighlightPlanes.push(d);
    }
    return d;
  }
  getPlane(e) {
    return e < 0 || e >= this.planeCount ? null : (this._planes[e] ?? null);
  }
  initializeHoleMap() {
    let e = this._floorHolesInverted.length > 0;
    for (let t = 0; t < this._height; t++) {
      let r = this._floorHoleMatrix[t];
      if (r != null) for (let a = 0; a < this._width; a++) r[a] = e;
    }
    for (let t = 0; t < this._floorHolesInverted.length; t++)
      this.initializeHole(this._floorHolesInverted.getWithIndex(t), true);
    for (let t = 0; t < this._floorHoles.length; t++) this.initializeHole(this._floorHoles.getWithIndex(t));
  }
  initializeHole(e, t = false) {
    if (e == null) return;
    let r = e.x;
    let a = e.x + e.width - 1;
    let s = e.y;
    let o = e.y + e.height - 1;
    r = r < 0 ? 0 : r;
    a = a >= this._width ? this._width - 1 : a;
    s = s < 0 ? 0 : s;
    o = o >= this._height ? this._height - 1 : o;
    for (let d = s; d <= o; d++) {
      let c = this._floorHoleMatrix[d];
      if (c != null) for (let f = r; f <= a; f++) c[f] = !t;
    }
  }
  extractPlanes(e, t = 0, r = 0, a = -1, s = -1, o = false) {
    let d = e.length;
    let c = e[0]?.length ?? 0;
    let f = s === -1 ? d : Math.min(d, r + s);
    let l = a === -1 ? c : Math.min(c, t + a);
    let b = Array.from({ length: f }, () => Array(l).fill(false));
    for (let _ = r; _ < f; _++)
      for (let u = t; u < l; u++) {
        let p = e[_]?.[u] ?? RoomPlaneParser.TILE_BLOCKED;
        if (p < 0 || b[_]?.[u]) continue;
        let m;
        let v;
        let w = u === 0 || e[_]?.[u - 1] !== p;
        let I = _ === 0 || e[_ - 1]?.[u] !== p;
        let C;
        let E = false;
        for (m = u + 1; m < l && !(e[_]?.[m] !== p || b[_]?.[m] || (_ > 0 && (e[_ - 1]?.[m] === p) === I)); m++);
        C = m === c || e[_]?.[m] !== p;
        let R = false;
        for (
          v = _ + 1;
          v <= f &&
          !R &&
          ((E = v === d || e[v]?.[u] !== p),
          (R = v === f || E || (u > 0 && (e[v]?.[u - 1] === p) === w) || (m < c && (e[v]?.[m] === p) === C)),
          v !== d);
          v++
        ) {
          for (let Y = u; Y < m; Y++)
            if ((e[v]?.[Y] === p) === E) {
              R = true;
              m = Y;
              break;
            }
          if (R) break;
        }
        E ||= v === d;
        C = m === c || e[_]?.[m] !== p;
        for (let Y = _; Y < v; Y++)
          for (let X = u; X < m; X++)
            if (b[Y] != null) {
              b[Y][X] = true;
            }
        let k = u / 4 - 0.5;
        let S = _ / 4 - 0.5;
        let G = (m - u) / 4;
        let z = (v - _) / 4;
        this.addFloor(new Vector3d(k + G, S + z, p / 4), new Vector3d(-G, 0, 0), new Vector3d(0, -z, 0), C, w, E, I, o);
      }
  }
  static expandFloorTiles(e) {
    let t = e.length;
    let r = e[0]?.length ?? 0;
    let a = Array.from({ length: t * 4 }, () => Array(r * 4).fill(0));
    let s = 0;
    for (let o = 0; o < t; o++) {
      let d = 0;
      for (let c = 0; c < r; c++) {
        let f = e[o]?.[c] ?? RoomPlaneParser.TILE_BLOCKED;
        if (f < 0 || f <= 255)
          for (let l = 0; l < 4; l++) for (let b = 0; b < 4; b++) a[s + l][d + b] = f < 0 ? f : f * 4;
        else {
          let l = (f & 255) * 4;
          let b = l + ((f >> 11) & 1) * 3;
          let _ = l + ((f >> 10) & 1) * 3;
          let u = l + ((f >> 9) & 1) * 3;
          let p = l + ((f >> 8) & 1) * 3;
          for (let m = 0; m < 3; m++) {
            let v = m + 1;
            a[s][d + m] = (b * (3 - m) + _ * m) / 3;
            a[s + 3][d + v] = (u * (3 - v) + p * v) / 3;
            a[s + v][d] = (b * (3 - v) + u * v) / 3;
            a[s + m][d + 3] = (_ * (3 - m) + p * m) / 3;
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
    for (let a = 1; a < t; a++)
      for (let s = 1; s < r; s++) {
        let o = e[a]?.[s] ?? RoomPlaneParser.TILE_BLOCKED;
        if (o < 0) continue;
        let d = (e[a - 1]?.[s - 1] ?? 0) & 255;
        let c = (e[a - 1]?.[s] ?? 0) & 255;
        let f = (e[a - 1]?.[s + 1] ?? 0) & 255;
        let l = (e[a]?.[s - 1] ?? 0) & 255;
        let b = (e[a]?.[s + 1] ?? 0) & 255;
        let _ = (e[a + 1]?.[s - 1] ?? 0) & 255;
        let u = (e[a + 1]?.[s] ?? 0) & 255;
        let p = (e[a + 1]?.[s + 1] ?? 0) & 255;
        let m = o + 1;
        let v =
          (d === m || c === m || l === m ? 8 : 0) |
          (f === m || c === m || b === m ? 4 : 0) |
          (_ === m || u === m || l === m ? 2 : 0) |
          (p === m || u === m || b === m ? 1 : 0);
        if (v === 15) {
          v = 0;
        }
        e[a][s] = o | (v << 8);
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
    let t = e[0]?.length ?? 0;
    let r = Array(t).fill(RoomPlaneParser.TILE_BLOCKED);
    let a = Array(t).fill(RoomPlaneParser.TILE_BLOCKED);
    e.push(a);
    e.unshift(r);
  }
};
