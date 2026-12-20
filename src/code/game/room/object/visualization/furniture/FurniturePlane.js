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
  constructor(location, leftSide, rightSide) {
    this._loc.assign(location);
    this._leftSide.assign(leftSide);
    this._rightSide.assign(rightSide);
    this._origLeftSide.assign(leftSide);
    this._origRightSide.assign(rightSide);
    let normal = Vector3d.crossProduct(this._leftSide, this._rightSide);
    if (normal != null) {
      this._normal.assign(normal);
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
  set color(color) {
    this._color = color >>> 0;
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
    for (let texture of this._textures.getValues()) texture.dispose();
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
  update(roomGeometry, geometryUpdate) {
    if (roomGeometry == null) return false;
    let changed = false;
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
        changed = true;
        if (Vector3d.cosAngle(roomGeometry.directionAxis, this._normal) > -0.001)
          return this._isVisible ? ((this._isVisible = false), true) : false;
        this.updateCorners(roomGeometry);
        let originDepth = roomGeometry.getScreenPosition(this._origin)?.z ?? 0;
        this._relativeDepth = Math.max(
          this._cornerA.z - originDepth,
          this._cornerB.z - originDepth,
          this._cornerC.z - originDepth,
          this._cornerD.z - originDepth,
        );
        this._isVisible = true;
      }
    }
    if (this.needsNewTexture(roomGeometry) || changed) {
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
      let texture = this.getTexture(roomGeometry, geometryUpdate);
      if (texture != null) {
        this.renderTexture(roomGeometry, texture);
      }
      this._bitmapData.unlock();
      return true;
    }
    return false;
  }
  cacheTexture(identifier, bitmapData) {
    let previous = this._textures.remove(identifier);
    if (previous != null && previous !== bitmapData) {
      previous.dispose();
    }
    this._textures.add(identifier, bitmapData);
    return true;
  }
  resetTextureCache() {
    for (let texture of this._textures.getValues()) texture.dispose();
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
  getTexture(roomGeometry, geometryUpdate) {
    let textureIdentifier = this.getTextureIdentifier(roomGeometry);
    if (textureIdentifier == null) return null;
    let texture = this._textures.getValue(textureIdentifier) ?? null;
    if (this.needsNewTexture(roomGeometry)) {
      let width = this._leftSide.length * roomGeometry.scale;
      let height = this._rightSide.length * roomGeometry.scale;
      if (width < 1) {
        width = 1;
      }
      if (height < 1) {
        height = 1;
      }
      if (texture == null) {
        texture = new BitmapData(width, height, true, 4278190080 | this._color);
        this.cacheTexture(textureIdentifier, texture);
      }
    }
    return texture;
  }
  updateCorners(roomGeometry) {
    let cornerBLoc = Vector3d.sum(this._loc, this._rightSide);
    let leftLoc = Vector3d.sum(this._loc, this._leftSide);
    let cornerCLoc = leftLoc != null ? Vector3d.sum(leftLoc, this._rightSide) : null;
    let cornerDLoc = Vector3d.sum(this._loc, this._leftSide);
    this._cornerA.assign(roomGeometry.getScreenPosition(this._loc));
    if (cornerBLoc != null) {
      this._cornerB.assign(roomGeometry.getScreenPosition(cornerBLoc));
    }
    if (cornerCLoc != null) {
      this._cornerC.assign(roomGeometry.getScreenPosition(cornerCLoc));
    }
    if (cornerDLoc != null) {
      this._cornerD.assign(roomGeometry.getScreenPosition(cornerDLoc));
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
    let minX = Math.min(this._cornerA.x, this._cornerB.x, this._cornerC.x, this._cornerD.x);
    let maxX = Math.max(this._cornerA.x, this._cornerB.x, this._cornerC.x, this._cornerD.x);
    let minY = Math.min(this._cornerA.y, this._cornerB.y, this._cornerC.y, this._cornerD.y);
    let maxY = Math.max(this._cornerA.y, this._cornerB.y, this._cornerC.y, this._cornerD.y);
    this._offset.x -= minX;
    this._offset.y -= minY;
    this._cornerA.x -= minX;
    this._cornerB.x -= minX;
    this._cornerC.x -= minX;
    this._cornerD.x -= minX;
    this._cornerA.y -= minY;
    this._cornerB.y -= minY;
    this._cornerC.y -= minY;
    this._cornerD.y -= minY;
    this._widthValue = maxX - minX;
    this._heightValue = maxY - minY;
  }
  renderTexture(roomGeometry, bitmapData) {
    if (this._bitmapData == null) return;
    let leftDeltaX = this._cornerD.x - this._cornerC.x;
    let leftDeltaY = this._cornerD.y - this._cornerC.y;
    let rightDeltaX = this._cornerB.x - this._cornerC.x;
    let rightDeltaY = this._cornerB.y - this._cornerC.y;
    if (Math.abs(rightDeltaX - bitmapData.width) <= 1) {
      rightDeltaX = bitmapData.width;
    }
    if (Math.abs(rightDeltaY - bitmapData.width) <= 1) {
      rightDeltaY = bitmapData.width;
    }
    if (Math.abs(leftDeltaX - bitmapData.height) <= 1) {
      leftDeltaX = bitmapData.height;
    }
    if (Math.abs(leftDeltaY - bitmapData.height) <= 1) {
      leftDeltaY = bitmapData.height;
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.a = rightDeltaX / bitmapData.width;
    flashMatrix.b = rightDeltaY / bitmapData.width;
    flashMatrix.c = leftDeltaX / bitmapData.height;
    flashMatrix.d = leftDeltaY / bitmapData.height;
    flashMatrix.translate(this._cornerC.x, this._cornerC.y);
    this.draw(bitmapData, flashMatrix);
  }
  draw(bitmapData, matrix) {
    if (this._bitmapData != null) {
      if (matrix.a === 1 && matrix.d === 1 && matrix.c === 0 && matrix.b !== 0 && Math.abs(matrix.b) <= 1) {
        let column = 0;
        let segmentStart = 0;
        let accumulated = 0;
        let rowOffset = 0;
        for (matrix.b > 0 && matrix.ty++; column < bitmapData.width;) {
          column++;
          accumulated += Math.abs(matrix.b);
          if (accumulated >= 1) {
            this._bitmapData.copyPixels(
              bitmapData,
              new FlashRectangle(segmentStart, 0, column - segmentStart, bitmapData.height),
              new FlashPoint(matrix.tx + segmentStart, matrix.ty + rowOffset),
              null,
              null,
              true,
            );
            segmentStart = column;
            if (matrix.b > 0) {
              rowOffset++;
            } else {
              rowOffset--;
            }
            accumulated = 0;
          }
        }
        if (accumulated > 0) {
          this._bitmapData.copyPixels(
            bitmapData,
            new FlashRectangle(segmentStart, 0, column - segmentStart, bitmapData.height),
            new FlashPoint(matrix.tx + segmentStart, matrix.ty + rowOffset),
            null,
            null,
            true,
          );
        }
        return;
      }
      this._bitmapData.draw(bitmapData, matrix, null, null, null, false);
    }
  }
};
