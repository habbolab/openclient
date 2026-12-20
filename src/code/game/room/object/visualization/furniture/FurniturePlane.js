var FurniturePlane = class {
  static {
    __name(this, "FurniturePlane");
  }
  _geometryUpdateId = -1;
  _directionX = 0;
  _directionY = 0;
  _directionZ = 0;
  _geometryScale = 0;
  _origin = new Vector3d();
  _loc = new Vector3d();
  _leftSide = new Vector3d();
  _rightSide = new Vector3d();
  _origLeftSide = new Vector3d();
  _origRightSide = new Vector3d();
  _normal = new Vector3d();
  _isVisible = true;
  _bitmapData = null;
  _textures = new HabboMap();
  _offset = new FlashPoint();
  _relativeDepth = 0;
  _color = 0;
  _isRotated = false;
  _cornerA = new Vector3d();
  _cornerB = new Vector3d();
  _cornerC = new Vector3d();
  _cornerD = new Vector3d();
  _widthValue = 0;
  _heightValue = 0;
  constructor(e, t, r) {
    this._loc.assign(e);
    this._leftSide.assign(t);
    this._rightSide.assign(r);
    this._origLeftSide.assign(t);
    this._origRightSide.assign(r);
    let a = Vector3d.crossProduct(this._leftSide, this._rightSide);
    if (a != null) {
      this._normal.assign(a);
      if (this._normal.length > 0) {
        this._normal.mul(1 / this._normal.length);
      }
    }
  }
  get bitmapData() {
    return this._isVisible && this._bitmapData != null ? this._bitmapData.clone() : null;
  }
  get visible() {
    return this._isVisible;
  }
  get offset() {
    return this._offset;
  }
  get relativeDepth() {
    return this._relativeDepth;
  }
  get color() {
    return this._color;
  }
  set color(e) {
    this._color = e >>> 0;
  }
  get leftSide() {
    return this._leftSide;
  }
  get rightSide() {
    return this._rightSide;
  }
  get location() {
    return this._loc;
  }
  get normal() {
    return this._normal;
  }
  dispose() {
    this._bitmapData?.dispose();
    this._bitmapData = null;
    for (let e of this._textures.getValues()) e.dispose();
    this._textures.dispose();
  }
  setRotation(isRotated) {
    if (isRotated !== this._isRotated) {
      if (isRotated) {
        this._leftSide.assign(this._origLeftSide);
        this._leftSide.mul(this._origRightSide.length / this._origLeftSide.length);
        this._rightSide.assign(this._origRightSide);
        this._rightSide.mul(this._origLeftSide.length / this._origRightSide.length);
      } else {
        this._leftSide.assign(this._origLeftSide);
        this._rightSide.assign(this._origRightSide);
      }
      this._geometryUpdateId = -1;
      this._directionX -= 1;
      this._isRotated = isRotated;
      this.resetTextureCache();
    }
  }
  update(roomGeometry, t) {
    if (roomGeometry == null) return false;
    let r = false;
    if (roomGeometry.updateId !== this._geometryUpdateId) {
      this._geometryUpdateId = roomGeometry.updateId;
      let direction = roomGeometry.direction;
      if (
        direction != null &&
        (direction.x !== this._directionX ||
          direction.y !== this._directionY ||
          direction.z !== this._directionZ ||
          roomGeometry.scale !== this._geometryScale)
      ) {
        this._directionX = direction.x;
        this._directionY = direction.y;
        this._directionZ = direction.z;
        this._geometryScale = roomGeometry.scale;
        r = true;
        if (Vector3d.cosAngle(roomGeometry.directionAxis, this._normal) > -0.001)
          return this._isVisible ? ((this._isVisible = false), true) : false;
        this.updateCorners(roomGeometry);
        let d = roomGeometry.getScreenPosition(this._origin)?.z ?? 0;
        this._relativeDepth = Math.max(
          this._cornerA.z - d,
          this._cornerB.z - d,
          this._cornerC.z - d,
          this._cornerD.z - d,
        );
        this._isVisible = true;
      }
    }
    if (this.needsNewTexture(roomGeometry) || r) {
      if (
        this._bitmapData == null ||
        this._widthValue !== this._bitmapData.width ||
        this._heightValue !== this._bitmapData.height
      ) {
        this._bitmapData?.dispose();
        this._bitmapData = null;
        if (this._widthValue < 1 || this._heightValue < 1) return true;
        this._bitmapData = new BitmapData(this._widthValue, this._heightValue, true, 16777215);
        this._bitmapData.lock();
      } else {
        if (this._widthValue < 1 || this._heightValue < 1) return false;
        this._bitmapData.lock();
        this._bitmapData.fillRect(this._bitmapData.rect, 16777215);
      }
      let texture = this.getTexture(roomGeometry, t);
      if (texture != null) {
        this.renderTexture(roomGeometry, texture);
      }
      this._bitmapData.unlock();
      return true;
    }
    return false;
  }
  cacheTexture(e, bitmapData) {
    let r = this._textures.remove(e);
    if (r != null && r !== bitmapData) {
      r.dispose();
    }
    this._textures.add(e, bitmapData);
    return true;
  }
  resetTextureCache() {
    for (let e of this._textures.getValues()) e.dispose();
    this._textures.reset();
  }
  getTextureIdentifier(roomGeometry) {
    return roomGeometry != null ? String(roomGeometry.scale) : null;
  }
  needsNewTexture(roomGeometry) {
    let textureIdentifier = this.getTextureIdentifier(roomGeometry);
    if (textureIdentifier == null) return false;
    let value = this._textures.getValue(textureIdentifier) ?? null;
    return this._widthValue > 0 && this._heightValue > 0 && value == null;
  }
  getTexture(roomGeometry, t) {
    let textureIdentifier = this.getTextureIdentifier(roomGeometry);
    if (textureIdentifier == null) return null;
    let a = this._textures.getValue(textureIdentifier) ?? null;
    if (this.needsNewTexture(roomGeometry)) {
      let s = this._leftSide.length * roomGeometry.scale;
      let o = this._rightSide.length * roomGeometry.scale;
      if (s < 1) {
        s = 1;
      }
      if (o < 1) {
        o = 1;
      }
      if (a == null) {
        a = new BitmapData(s, o, true, 4278190080 | this._color);
        this.cacheTexture(textureIdentifier, a);
      }
    }
    return a;
  }
  updateCorners(roomGeometry) {
    let t = Vector3d.sum(this._loc, this._rightSide);
    let r = Vector3d.sum(this._loc, this._leftSide);
    let a = r != null ? Vector3d.sum(r, this._rightSide) : null;
    let s = Vector3d.sum(this._loc, this._leftSide);
    this._cornerA.assign(roomGeometry.getScreenPosition(this._loc));
    if (t != null) {
      this._cornerB.assign(roomGeometry.getScreenPosition(t));
    }
    if (a != null) {
      this._cornerC.assign(roomGeometry.getScreenPosition(a));
    }
    if (s != null) {
      this._cornerD.assign(roomGeometry.getScreenPosition(s));
    }
    let screenPoint = roomGeometry.getScreenPoint(this._origin);
    if (screenPoint != null) {
      this._offset.x = Math.round(screenPoint.x);
      this._offset.y = Math.round(screenPoint.y);
    }
    this._cornerA.x = Math.round(this._cornerA.x);
    this._cornerA.y = Math.round(this._cornerA.y);
    this._cornerB.x = Math.round(this._cornerB.x);
    this._cornerB.y = Math.round(this._cornerB.y);
    this._cornerC.x = Math.round(this._cornerC.x);
    this._cornerC.y = Math.round(this._cornerC.y);
    this._cornerD.x = Math.round(this._cornerD.x);
    this._cornerD.y = Math.round(this._cornerD.y);
    let d = Math.min(this._cornerA.x, this._cornerB.x, this._cornerC.x, this._cornerD.x);
    let c = Math.max(this._cornerA.x, this._cornerB.x, this._cornerC.x, this._cornerD.x);
    let f = Math.min(this._cornerA.y, this._cornerB.y, this._cornerC.y, this._cornerD.y);
    let l = Math.max(this._cornerA.y, this._cornerB.y, this._cornerC.y, this._cornerD.y);
    this._offset.x -= d;
    this._offset.y -= f;
    this._cornerA.x -= d;
    this._cornerB.x -= d;
    this._cornerC.x -= d;
    this._cornerD.x -= d;
    this._cornerA.y -= f;
    this._cornerB.y -= f;
    this._cornerC.y -= f;
    this._cornerD.y -= f;
    this._widthValue = c - d;
    this._heightValue = l - f;
  }
  renderTexture(roomGeometry, bitmapData) {
    if (this._bitmapData == null) return;
    let r = this._cornerD.x - this._cornerC.x;
    let a = this._cornerD.y - this._cornerC.y;
    let s = this._cornerB.x - this._cornerC.x;
    let o = this._cornerB.y - this._cornerC.y;
    if (Math.abs(s - bitmapData.width) <= 1) {
      s = bitmapData.width;
    }
    if (Math.abs(o - bitmapData.width) <= 1) {
      o = bitmapData.width;
    }
    if (Math.abs(r - bitmapData.height) <= 1) {
      r = bitmapData.height;
    }
    if (Math.abs(a - bitmapData.height) <= 1) {
      a = bitmapData.height;
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.a = s / bitmapData.width;
    flashMatrix.b = o / bitmapData.width;
    flashMatrix.c = r / bitmapData.height;
    flashMatrix.d = a / bitmapData.height;
    flashMatrix.translate(this._cornerC.x, this._cornerC.y);
    this.draw(bitmapData, flashMatrix);
  }
  draw(bitmapData, t) {
    if (this._bitmapData != null) {
      if (t.a === 1 && t.d === 1 && t.c === 0 && t.b !== 0 && Math.abs(t.b) <= 1) {
        let r = 0;
        let a = 0;
        let s = 0;
        let o = 0;
        for (t.b > 0 && t.ty++; r < bitmapData.width;) {
          r++;
          s += Math.abs(t.b);
          if (s >= 1) {
            this._bitmapData.copyPixels(
              bitmapData,
              new FlashRectangle(a, 0, r - a, bitmapData.height),
              new FlashPoint(t.tx + a, t.ty + o),
              null,
              null,
              true,
            );
            a = r;
            if (t.b > 0) {
              o++;
            } else {
              o--;
            }
            s = 0;
          }
        }
        if (s > 0) {
          this._bitmapData.copyPixels(
            bitmapData,
            new FlashRectangle(a, 0, r - a, bitmapData.height),
            new FlashPoint(t.tx + a, t.ty + o),
            null,
            null,
            true,
          );
        }
        return;
      }
      this._bitmapData.draw(bitmapData, t, null, null, null, false);
    }
  }
};
