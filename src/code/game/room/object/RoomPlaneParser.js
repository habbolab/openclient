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
  set wallHeight(value) {
    this._wallHeightValue = value < 0 ? 0 : value;
  }
  get wallThicknessMultiplier() {
    return this._wallThicknessMultiplier;
  }
  set wallThicknessMultiplier(value) {
    this._wallThicknessMultiplier = value < 0 ? 0 : value;
  }
  get floorThicknessMultiplier() {
    return this._floorThicknessMultiplier;
  }
  set floorThicknessMultiplier(value) {
    this._floorThicknessMultiplier = value < 0 ? 0 : value;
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
  initializeTileMap(width, height) {
    let mapWidth = Math.max(0, Math.trunc(width));
    let mapHeight = Math.max(0, Math.trunc(height));
    this._tileMatrix = [];
    this._tileMatrixOriginal = [];
    this._floorHoleMatrix = [];
    for (let i = 0; i < mapHeight; i++) {
      let row = [];
      let originalRow = [];
      let holeRow = [];
      for (let j = 0; j < mapWidth; j++) {
        row[j] = RoomPlaneParser.TILE_BLOCKED;
        originalRow[j] = RoomPlaneParser.TILE_BLOCKED;
        holeRow[j] = false;
      }
      this._tileMatrix.push(row);
      this._tileMatrixOriginal.push(originalRow);
      this._floorHoleMatrix.push(holeRow);
    }
    this._width = mapWidth;
    this._height = mapHeight;
    this._minX = this._width;
    this._maxX = -1;
    this._minY = this._height;
    this._maxY = -1;
    return true;
  }
  setTileHeight(x, y, height) {
    if (x < 0 || x >= this._width || y < 0 || y >= this._height) return false;
    let row = this._tileMatrix[y];
    if (row == null) return false;
    row[x] = height;
    if (height >= 0) {
      if (x < this._minX) {
        this._minX = x;
      }
      if (x > this._maxX) {
        this._maxX = x;
      }
      if (y < this._minY) {
        this._minY = y;
      }
      if (y > this._maxY) {
        this._maxY = y;
      }
    } else {
      if (x === this._minX || x === this._maxX) {
        let hasTile = false;
        for (let i = this._minY; i < this._maxY; i++)
          if (this.getTileHeightInternal(x, i) >= 0) {
            hasTile = true;
            break;
          }
        if (!hasTile) {
          if (x === this._minX) {
            this._minX++;
          }
          if (x === this._maxX) {
            this._maxX--;
          }
        }
      }
      if (y === this._minY || y === this._maxY) {
        let hasTile = false;
        for (let i = this._minX; i < this._maxX; i++)
          if (this.getTileHeight(i, y) >= 0) {
            hasTile = true;
            break;
          }
        if (!hasTile) {
          if (y === this._minY) {
            this._minY++;
          }
          if (y === this._maxY) {
            this._maxY--;
          }
        }
      }
    }
    return true;
  }
  getTileHeight(x, y) {
    if (x < 0 || x >= this._width || y < 0 || y >= this._height) return RoomPlaneParser.TILE_BLOCKED;
    let row = this._tileMatrix[y];
    return Math.abs(row?.[x] ?? RoomPlaneParser.TILE_BLOCKED);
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
  initializeHighlightArea(x, y, width, height) {
    this.clearHighlightArea();
    if (this._expandedFloorTiles != null) {
      this.extractPlanes(this._expandedFloorTiles, x * 4, y * 4, width * 4, height * 4, true);
    }
  }
  clearHighlightArea() {
    let length = this._temporaryHighlightPlanes.length;
    let keptCount = Math.max(0, this._planes.length - length);
    this._planes = this._planes.slice(0, keptCount);
    this._temporaryHighlightPlanes.length = 0;
    return length;
  }
  initializeFromXML(xml) {
    if (xml == null) return false;
    this.reset();
    this.resetFloorHoles();
    let tileMap = xml.child("tileMap").toArray()[0];
    if (
      tileMap == null ||
      typeof tileMap == "string" ||
      !XMLValidator.checkRequiredAttributes(tileMap, ["width", "height", "wallHeight"])
    )
      return false;
    let width = Number.parseInt(String(tileMap.attribute("width")), 10);
    let height = Number.parseInt(String(tileMap.attribute("height")), 10);
    let wallHeight = Number.parseFloat(String(tileMap.attribute("wallHeight")));
    let fixedWallsAttribute = String(tileMap.attribute("fixedWallsHeight"));
    let fixedWallHeight = fixedWallsAttribute !== "" ? Number.parseInt(fixedWallsAttribute, 10) : -1;
    this.initializeTileMap(width, height);
    let tileRows = tileMap.child("tileRow").toArray();
    for (let i = 0; i < tileRows.length; i++) {
      let tileRow = tileRows[i];
      if (tileRow == null || typeof tileRow == "string") continue;
      let tileXmls = tileRow.child("tile").toArray();
      for (let j = 0; j < tileXmls.length; j++) {
        let tile = tileXmls[j];
        if (tile == null || typeof tile == "string") continue;
        let tileHeight = Number.parseFloat(String(tile.attribute("height")));
        this.setTileHeight(j, i, tileHeight);
      }
    }
    let holeMaps = xml.child("holeMap").toArray();
    if (holeMaps.length > 0) {
      let holeMap = holeMaps[0];
      if (holeMap != null && typeof holeMap != "string") {
        let holeXmls = holeMap.child("hole").toArray();
        for (let holeXml of holeXmls)
          if (!(
            holeXml == null ||
            typeof holeXml == "string" ||
            !XMLValidator.checkRequiredAttributes(holeXml, ["id", "x", "y", "width", "height", "invert"])
          )) {
            this.addFloorHole(
              Number.parseInt(String(holeXml.attribute("id")), 10),
              Number.parseInt(String(holeXml.attribute("x")), 10),
              Number.parseInt(String(holeXml.attribute("y")), 10),
              Number.parseInt(String(holeXml.attribute("width")), 10),
              Number.parseInt(String(holeXml.attribute("height")), 10),
              String(holeXml.attribute("invert")) === "true",
            );
          }
        this.initializeHoleMap();
      }
    }
    this.wallHeight = wallHeight;
    this.initializeFromTileData(fixedWallHeight);
    return true;
  }
  isPlaneTemporaryHighlighter(index) {
    if (index < 0 || index >= this.planeCount) return false;
    let plane = this._planes[index];
    return plane != null && this._temporaryHighlightPlanes.includes(plane);
  }
  getXML() {
    let xmlElement = createXmlElement("roomData");
    let tileMapElement = createXmlElement("tileMap", {
      width: this._width,
      height: this._height,
      wallHeight: this._wallHeightValue,
      fixedWallsHeight: this._fixedWallHeight,
    });
    for (let i = 0; i < this._height; i++) {
      let xmlElement = createXmlElement("tileRow");
      let heights = this._tileMatrixOriginal[i] ?? [];
      for (let j = 0; j < this._width; j++)
        xmlElement.appendChildElement("tile", { height: heights[j] ?? RoomPlaneParser.TILE_BLOCKED });
      tileMapElement.appendChild(xmlElement);
    }
    let holeMapElement = createXmlElement("holeMap");
    for (let i = 0; i < this._floorHoles.length; i++) {
      let withIndex = this._floorHoles.getWithIndex(i);
      let key = this._floorHoles.getKey(i);
      if (withIndex != null && key != null) {
        holeMapElement.appendChildElement("hole", {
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
        holeMapElement.appendChildElement("hole", {
          id: key,
          x: withIndex.x,
          y: withIndex.y,
          width: withIndex.width,
          height: withIndex.height,
          invert: true,
        });
      }
    }
    xmlElement.appendChild(tileMapElement);
    xmlElement.appendChild(holeMapElement);
    xmlElement.appendChildElement("dimensions", { minX: this.minX, maxX: this.maxX, minY: this.minY, maxY: this.maxY });
    return xmlElement;
  }
  getPlaneLocation(index) {
    return this.getPlane(index)?.loc ?? null;
  }
  getPlaneNormal(index) {
    return this.getPlane(index)?.normal ?? null;
  }
  getPlaneLeftSide(index) {
    return this.getPlane(index)?.leftSide ?? null;
  }
  getPlaneRightSide(index) {
    return this.getPlane(index)?.rightSide ?? null;
  }
  getPlaneNormalDirection(index) {
    return this.getPlane(index)?.normalDirection ?? null;
  }
  getPlaneSecondaryNormals(index) {
    let plane = this.getPlane(index);
    if (plane == null) return null;
    let secondaryNormals = [];
    for (let i = 0; i < plane.secondaryNormalCount; i++) {
      let secondaryNormal = plane.getSecondaryNormal(i);
      if (secondaryNormal != null) {
        secondaryNormals.push(secondaryNormal);
      }
    }
    return secondaryNormals;
  }
  getPlaneType(index) {
    return this.getPlane(index)?.type ?? RoomPlaneData.PLANE_UNDEFINED;
  }
  getPlaneMaskCount(index) {
    return this.getPlane(index)?.maskCount ?? 0;
  }
  getPlaneMaskLeftSideLoc(planeIndex, maskIndex) {
    return this.getPlane(planeIndex)?.getMaskLeftSideLoc(maskIndex) ?? -1;
  }
  getPlaneMaskRightSideLoc(planeIndex, maskIndex) {
    return this.getPlane(planeIndex)?.getMaskRightSideLoc(maskIndex) ?? -1;
  }
  getPlaneMaskLeftSideLength(planeIndex, maskIndex) {
    return this.getPlane(planeIndex)?.getMaskLeftSideLength(maskIndex) ?? -1;
  }
  getPlaneMaskRightSideLength(planeIndex, maskIndex) {
    return this.getPlane(planeIndex)?.getMaskRightSideLength(maskIndex) ?? -1;
  }
  addFloorHole(id, x, y, width, height, inverted = false) {
    this.removeFloorHole(id);
    let roomFloorHole = new RoomFloorHole(x, y, width, height);
    if (inverted) {
      this._floorHolesInverted.add(id, roomFloorHole);
    } else {
      this._floorHoles.add(id, roomFloorHole);
    }
  }
  removeFloorHole(id) {
    this._floorHoles.remove(id);
    this._floorHolesInverted.remove(id);
  }
  resetFloorHoles() {
    this._floorHoles.reset();
    this._floorHolesInverted.reset();
  }
  getTileHeightOriginal(x, y) {
    return x < 0 || x >= this._width || y < 0 || y >= this._height
      ? RoomPlaneParser.TILE_BLOCKED
      : this._floorHoleMatrix[y]?.[x]
        ? RoomPlaneParser.TILE_HOLE
        : (this._tileMatrixOriginal[y]?.[x] ?? RoomPlaneParser.TILE_BLOCKED);
  }
  getTileHeightInternal(x, y) {
    return x < 0 || x >= this._width || y < 0 || y >= this._height
      ? RoomPlaneParser.TILE_BLOCKED
      : (this._tileMatrix[y]?.[x] ?? RoomPlaneParser.TILE_BLOCKED);
  }
  initialize(entranceTile) {
    let entranceHeight = 0;
    if (entranceTile != null) {
      entranceHeight = this.getTileHeight(entranceTile.x, entranceTile.y);
      this.setTileHeight(entranceTile.x, entranceTile.y, RoomPlaneParser.TILE_BLOCKED);
    }
    this._floorHeight = RoomPlaneParser.getMaxTileHeight(this._tileMatrix);
    this.createWallPlanes();
    let heightMap = this._tileMatrix.map((row) => row.slice());
    RoomPlaneParser.padHeightMap(heightMap);
    RoomPlaneParser.addTileTypes(heightMap);
    RoomPlaneParser.unpadHeightMap(heightMap);
    this._expandedFloorTiles = RoomPlaneParser.expandFloorTiles(heightMap);
    this.extractPlanes(this._expandedFloorTiles);
    if (entranceTile != null) {
      this.setTileHeight(entranceTile.x, entranceTile.y, entranceHeight);
      this.addFloor(
        new Vector3d(entranceTile.x + 0.5, entranceTile.y + 0.5, entranceHeight),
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
  static getMaxTileHeight(heightMap) {
    let maxHeight = 0;
    for (let row of heightMap)
      for (let height of row)
        if (height > maxHeight) {
          maxHeight = height;
        }
    return maxHeight;
  }
  static findEntranceTile(heightMap) {
    if (heightMap == null || heightMap.length === 0) return null;
    let firstTileColumns = [];
    for (let i = 0; i < heightMap.length; i++) {
      let row = heightMap[i];
      if (row == null || row.length === 0) return null;
      for (let j = 0; j < row.length; j++)
        if ((row[j] ?? RoomPlaneParser.TILE_BLOCKED) >= 0) {
          firstTileColumns.push(j);
          break;
        }
      if (firstTileColumns.length < i + 1) {
        firstTileColumns.push(row.length + 1);
      }
    }
    for (let i = 1; i < firstTileColumns.length - 1; i++) {
      let firstTileColumn = Math.trunc(firstTileColumns[i] ?? 0);
      let previousColumn = Math.trunc(firstTileColumns[i - 1] ?? 0);
      let nextColumn = Math.trunc(firstTileColumns[i + 1] ?? 0);
      if (firstTileColumn <= previousColumn - 1 && firstTileColumn <= nextColumn - 1)
        return new FlashPoint(firstTileColumn, i);
    }
    return null;
  }
  generateWallData(start, includeHoles) {
    let roomWallData = new RoomWallData();
    let extractors = [
      this.extractTopWall.bind(this),
      this.extractRightWall.bind(this),
      this.extractBottomWall.bind(this),
      this.extractLeftWall.bind(this),
    ];
    let direction = 0;
    let position = new FlashPoint(start.x, start.y);
    let steps = 0;
    for (; steps++ < 1e3;) {
      let border = false;
      let leftTurn = false;
      let wallDirection = direction;
      if (position.x < this.minX || position.x > this.maxX || position.y < this.minY || position.y > this.maxY) {
        border = true;
      }
      let nextPosition = extractors[direction]?.(position, includeHoles) ?? null;
      if (nextPosition == null) return null;
      let wallLength = Math.abs(nextPosition.x - position.x) + Math.abs(nextPosition.y - position.y);
      if (position.x === nextPosition.x || position.y === nextPosition.y) {
        direction = (direction - 1 + extractors.length) % extractors.length;
        wallLength += 1;
        leftTurn = true;
      } else {
        direction = (direction + 1) % extractors.length;
        wallLength -= 1;
      }
      roomWallData.addWall(position, wallDirection, wallLength, border, leftTurn);
      if (
        nextPosition.x === start.x &&
        nextPosition.y === start.y &&
        (nextPosition.x !== position.x || nextPosition.y !== position.y)
      )
        break;
      position = nextPosition;
    }
    return roomWallData.count === 0 ? null : roomWallData;
  }
  hidePeninsulaWallChains(roomWallData) {
    let index = 0;
    for (; index < roomWallData.count;) {
      let chainStart = index;
      let chainEnd = index;
      let turnDepth = 0;
      let isPeninsula = false;
      for (; index < roomWallData.count && !roomWallData.getBorder(index);) {
        if (roomWallData.getLeftTurn(index)) {
          turnDepth++;
        } else {
          if (turnDepth > 0) {
            turnDepth--;
          }
        }
        if (turnDepth > 1) {
          isPeninsula = true;
        }
        chainEnd = index;
        index++;
      }
      if (isPeninsula) for (let j = chainStart; j <= chainEnd; j++) roomWallData.setHideWall(j, true);
      index++;
    }
  }
  updateWallsNextToHoles(roomWallData) {
    for (let i = 0; i < roomWallData.count; i++) {
      if (roomWallData.getHideWall(i)) continue;
      let corner = roomWallData.getCorner(i);
      let direction = roomWallData.getDirection(i);
      let length = roomWallData.getLength(i);
      let directionVector = RoomWallData.WALL_DIRECTION_VECTORS[direction];
      let normalVector = RoomWallData.WALL_NORMAL_VECTORS[direction];
      let holeCount = 0;
      for (let j = 0; j < length; j++)
        if (
          this.getTileHeightInternal(
            corner.x + j * directionVector.x - normalVector.x,
            corner.y + j * directionVector.y - normalVector.y,
          ) === RoomPlaneParser.TILE_HOLE
        ) {
          if (j > 0 && holeCount === 0) {
            roomWallData.setLength(i, j);
            break;
          }
          holeCount++;
        } else if (holeCount > 0) {
          roomWallData.moveCorner(i, holeCount);
          break;
        }
      if (holeCount === length) {
        roomWallData.setHideWall(i, true);
      }
    }
  }
  resolveOriginalWallIndex(start, end, roomWallData) {
    let minY = Math.min(start.y, end.y);
    let maxY = Math.max(start.y, end.y);
    let minX = Math.min(start.x, end.x);
    let maxX = Math.max(start.x, end.x);
    for (let i = 0; i < roomWallData.count; i++) {
      let corner = roomWallData.getCorner(i);
      let endPoint = roomWallData.getEndPoint(i);
      if (start.x === end.x) {
        if (corner.x === start.x && endPoint.x === start.x) {
          let wallMinY = Math.min(corner.y, endPoint.y);
          let wallMaxY = Math.max(corner.y, endPoint.y);
          if (wallMinY <= minY && maxY <= wallMaxY) return i;
        }
      } else if (start.y === end.y && corner.y === start.y && endPoint.y === start.y) {
        let wallMinX = Math.min(corner.x, endPoint.x);
        let wallMaxX = Math.max(corner.x, endPoint.x);
        if (wallMinX <= minX && maxX <= wallMaxX) return i;
      }
    }
    return -1;
  }
  hideOriginallyHiddenWalls(wallData, originalWallData) {
    for (let i = 0; i < wallData.count; i++) {
      if (wallData.getHideWall(i)) continue;
      let corner = wallData.getCorner(i);
      let flashPoint = new FlashPoint(corner.x, corner.y);
      let directionVector = RoomWallData.WALL_DIRECTION_VECTORS[wallData.getDirection(i)];
      let length = wallData.getLength(i);
      flashPoint.x += directionVector.x * length;
      flashPoint.y += directionVector.y * length;
      let originalIndex = this.resolveOriginalWallIndex(corner, flashPoint, originalWallData);
      if (originalIndex >= 0) {
        if (originalWallData.getHideWall(originalIndex)) {
          wallData.setHideWall(i, true);
        }
      } else {
        wallData.setHideWall(i, true);
      }
    }
  }
  checkWallHiding(wallData, originalWallData) {
    this.hidePeninsulaWallChains(originalWallData);
    this.updateWallsNextToHoles(wallData);
    this.hideOriginallyHiddenWalls(wallData, originalWallData);
  }
  addWalls(wallData, originalWallData) {
    let count = wallData.count;
    let originalCount = originalWallData.count;
    for (let i = 0; i < count; i++) {
      if (wallData.getHideWall(i)) continue;
      let corner = wallData.getCorner(i);
      let direction = wallData.getDirection(i);
      let length = wallData.getLength(i);
      let directionVector = RoomWallData.WALL_DIRECTION_VECTORS[direction];
      let normalVector = RoomWallData.WALL_NORMAL_VECTORS[direction];
      let lowestHeight = -1;
      for (let j = 0; j < length; j++) {
        let tileHeightInternal = this.getTileHeightInternal(
          corner.x + j * directionVector.x + normalVector.x,
          corner.y + j * directionVector.y + normalVector.y,
        );
        if (tileHeightInternal >= 0 && (tileHeightInternal < lowestHeight || lowestHeight < 0)) {
          lowestHeight = tileHeightInternal;
        }
      }
      let wallLocation = new Vector3d(corner.x, corner.y, lowestHeight);
      wallLocation = Vector3d.sum(wallLocation, Vector3d.product(normalVector, 0.5));
      wallLocation = Vector3d.sum(wallLocation, Vector3d.product(directionVector, -0.5));
      let planeHeight =
        this.wallHeight + Math.min(RoomPlaneParser.MAX_WALL_ADDITIONAL_HEIGHT, this.floorHeight) - lowestHeight;
      let wallSide = Vector3d.product(directionVector, -length);
      let vector3d = new Vector3d(0, 0, planeHeight);
      wallLocation = Vector3d.dif(wallLocation, wallSide);
      let originalIndex = this.resolveOriginalWallIndex(corner, wallData.getEndPoint(i), originalWallData);
      let nextDirection =
        originalIndex >= 0
          ? originalWallData.getDirection((originalIndex + 1) % originalCount)
          : wallData.getDirection((i + 1) % count);
      let previousDirection =
        originalIndex >= 0
          ? originalWallData.getDirection((originalIndex - 1 + originalCount) % originalCount)
          : wallData.getDirection((i - 1 + count) % count);
      let cornerNormal = null;
      if ((nextDirection - direction + 4) % 4 === 3) {
        cornerNormal = RoomWallData.WALL_NORMAL_VECTORS[nextDirection];
      } else {
        if ((direction - previousDirection + 4) % 4 === 3) {
          cornerNormal = RoomWallData.WALL_NORMAL_VECTORS[previousDirection];
        }
      }
      let leftTurn = wallData.getLeftTurn(i);
      let previousLeftTurn = wallData.getLeftTurn((i - 1 + count) % count);
      let hideWall = wallData.getHideWall((i + 1) % count);
      let manuallyLeftCut = wallData.getManuallyLeftCut(i);
      let manuallyRightCut = wallData.getManuallyRightCut(i);
      this.addWall(
        wallLocation,
        wallSide,
        vector3d,
        cornerNormal,
        !previousLeftTurn || manuallyLeftCut,
        !leftTurn || manuallyRightCut,
        !hideWall,
      );
    }
  }
  createWallPlanes() {
    if (this._tileMatrix.length === 0) return false;
    for (let row of this._tileMatrix) if (row == null || row.length === 0) return false;
    let wallBaseHeight = Math.min(
      RoomPlaneParser.MAX_WALL_ADDITIONAL_HEIGHT,
      this._fixedWallHeight !== -1 ? this._fixedWallHeight : RoomPlaneParser.getMaxTileHeight(this._tileMatrix),
    );
    let minX = this.minX;
    let startY = this.minY;
    for (startY = this.minY; startY <= this.maxY; startY++)
      if (this.getTileHeightInternal(minX, startY) > RoomPlaneParser.TILE_HOLE) {
        startY--;
        break;
      }
    if (startY > this.maxY) return false;
    let flashPoint = new FlashPoint(minX, startY);
    let wallData = this.generateWallData(flashPoint, true);
    let originalWallData = this.generateWallData(flashPoint, false);
    if (wallData != null && originalWallData != null) {
      this.checkWallHiding(wallData, originalWallData);
      this.addWalls(wallData, originalWallData);
    }
    for (let i = 0; i < this.tileMapHeight; i++)
      for (let j = 0; j < this.tileMapWidth; j++)
        if (this.getTileHeightInternal(j, i) < 0) {
          this.setTileHeight(j, i, -(wallBaseHeight + this.wallHeight));
        }
    return true;
  }
  extractTopWall(position, includeHoles) {
    if (position == null) return null;
    let offset = 1;
    let threshold = includeHoles ? RoomPlaneParser.TILE_HOLE : RoomPlaneParser.TILE_BLOCKED;
    for (; offset < 1e3;) {
      if (this.getTileHeightInternal(position.x + offset, position.y) > threshold)
        return new FlashPoint(position.x + offset - 1, position.y);
      if (this.getTileHeightInternal(position.x + offset, position.y + 1) <= threshold)
        return new FlashPoint(position.x + offset, position.y + 1);
      offset++;
    }
    return null;
  }
  extractRightWall(position, includeHoles) {
    if (position == null) return null;
    let offset = 1;
    let threshold = includeHoles ? RoomPlaneParser.TILE_HOLE : RoomPlaneParser.TILE_BLOCKED;
    for (; offset < 1e3;) {
      if (this.getTileHeightInternal(position.x, position.y + offset) > threshold)
        return new FlashPoint(position.x, position.y + offset - 1);
      if (this.getTileHeightInternal(position.x - 1, position.y + offset) <= threshold)
        return new FlashPoint(position.x - 1, position.y + offset);
      offset++;
    }
    return null;
  }
  extractBottomWall(position, includeHoles) {
    if (position == null) return null;
    let offset = 1;
    let threshold = includeHoles ? RoomPlaneParser.TILE_HOLE : RoomPlaneParser.TILE_BLOCKED;
    for (; offset < 1e3;) {
      if (this.getTileHeightInternal(position.x - offset, position.y) > threshold)
        return new FlashPoint(position.x - (offset - 1), position.y);
      if (this.getTileHeightInternal(position.x - offset, position.y - 1) <= threshold)
        return new FlashPoint(position.x - offset, position.y - 1);
      offset++;
    }
    return null;
  }
  extractLeftWall(position, includeHoles) {
    if (position == null) return null;
    let offset = 1;
    let threshold = includeHoles ? RoomPlaneParser.TILE_HOLE : RoomPlaneParser.TILE_BLOCKED;
    for (; offset < 1e3;) {
      if (this.getTileHeightInternal(position.x, position.y - offset) > threshold)
        return new FlashPoint(position.x, position.y - (offset - 1));
      if (this.getTileHeightInternal(position.x + 1, position.y - offset) <= threshold)
        return new FlashPoint(position.x + 1, position.y - offset);
      offset++;
    }
    return null;
  }
  addWall(loc, leftSide, rightSide, secondaryNormal, leftEdge, rightEdge, endCap) {
    this.addPlane(RoomPlaneData.PLANE_WALL, loc, leftSide, rightSide, [secondaryNormal]);
    this.addPlane(RoomPlaneData.PLANE_LANDSCAPE, loc, leftSide, rightSide, [secondaryNormal]);
    let wallThickness = RoomPlaneParser.WALL_THICKNESS * this._wallThicknessMultiplier;
    let floorThickness = RoomPlaneParser.FLOOR_THICKNESS * this._floorThicknessMultiplier;
    let normal = Vector3d.crossProduct(leftSide, rightSide);
    if (normal == null || normal.length === 0) return;
    let thicknessVector = Vector3d.product(normal, (1 / normal.length) * -wallThickness);
    this.addPlane(RoomPlaneData.PLANE_WALL, Vector3d.sum(loc, rightSide), leftSide, thicknessVector, [
      normal,
      secondaryNormal,
    ]);
    if (leftEdge) {
      this.addPlane(
        RoomPlaneData.PLANE_WALL,
        Vector3d.sum(Vector3d.sum(loc, leftSide), rightSide),
        Vector3d.product(rightSide, -(rightSide.length + floorThickness) / rightSide.length),
        thicknessVector,
        [normal, secondaryNormal],
      );
    }
    if (
      rightEdge &&
      (this.addPlane(
        RoomPlaneData.PLANE_WALL,
        Vector3d.sum(loc, Vector3d.product(rightSide, -floorThickness / rightSide.length)),
        Vector3d.product(rightSide, (rightSide.length + floorThickness) / rightSide.length),
        thicknessVector,
        [normal, secondaryNormal],
      ),
      endCap)
    ) {
      let capVector = Vector3d.product(leftSide, wallThickness / leftSide.length);
      this.addPlane(
        RoomPlaneData.PLANE_WALL,
        Vector3d.sum(Vector3d.sum(loc, rightSide), Vector3d.product(capVector, -1)),
        capVector,
        thicknessVector,
        [normal, leftSide, secondaryNormal],
      );
    }
  }
  addFloor(
    loc,
    leftSide,
    rightSide,
    hasColumnEndEdge,
    hasColumnStartEdge,
    hasRowEndEdge,
    hasRowStartEdge,
    highlight = false,
  ) {
    if (this.addPlane(RoomPlaneData.PLANE_FLOOR, loc, leftSide, rightSide, null, highlight) == null) return;
    let thickness = RoomPlaneParser.FLOOR_THICKNESS * this._floorThicknessMultiplier;
    let vector3d = new Vector3d(0, 0, thickness);
    let lowerLoc = Vector3d.dif(loc, vector3d);
    if (hasRowEndEdge) {
      this.addPlane(RoomPlaneData.PLANE_FLOOR, lowerLoc, leftSide, vector3d, null, highlight);
    }
    if (hasRowStartEdge) {
      this.addPlane(
        RoomPlaneData.PLANE_FLOOR,
        Vector3d.sum(lowerLoc, Vector3d.sum(leftSide, rightSide)),
        Vector3d.product(leftSide, -1),
        vector3d,
        null,
        highlight,
      );
    }
    if (hasColumnEndEdge) {
      this.addPlane(
        RoomPlaneData.PLANE_FLOOR,
        Vector3d.sum(lowerLoc, rightSide),
        Vector3d.product(rightSide, -1),
        vector3d,
        null,
        highlight,
      );
    }
    if (hasColumnStartEdge) {
      this.addPlane(RoomPlaneData.PLANE_FLOOR, Vector3d.sum(lowerLoc, leftSide), rightSide, vector3d, null, highlight);
    }
  }
  addPlane(type, loc, leftSide, rightSide, secondaryNormals = null, highlight = false) {
    if (leftSide.length === 0 || rightSide.length === 0) return null;
    let roomPlaneData = new RoomPlaneData(type, loc, leftSide, rightSide, secondaryNormals);
    this._planes.push(roomPlaneData);
    if (highlight) {
      this._temporaryHighlightPlanes.push(roomPlaneData);
    }
    return roomPlaneData;
  }
  getPlane(index) {
    return index < 0 || index >= this.planeCount ? null : (this._planes[index] ?? null);
  }
  initializeHoleMap() {
    let hasInverted = this._floorHolesInverted.length > 0;
    for (let i = 0; i < this._height; i++) {
      let row = this._floorHoleMatrix[i];
      if (row != null) for (let j = 0; j < this._width; j++) row[j] = hasInverted;
    }
    for (let i = 0; i < this._floorHolesInverted.length; i++)
      this.initializeHole(this._floorHolesInverted.getWithIndex(i), true);
    for (let i = 0; i < this._floorHoles.length; i++) this.initializeHole(this._floorHoles.getWithIndex(i));
  }
  initializeHole(roomFloorHole, inverted = false) {
    if (roomFloorHole == null) return;
    let minX = roomFloorHole.x;
    let maxX = roomFloorHole.x + roomFloorHole.width - 1;
    let minY = roomFloorHole.y;
    let maxY = roomFloorHole.y + roomFloorHole.height - 1;
    minX = minX < 0 ? 0 : minX;
    maxX = maxX >= this._width ? this._width - 1 : maxX;
    minY = minY < 0 ? 0 : minY;
    maxY = maxY >= this._height ? this._height - 1 : maxY;
    for (let i = minY; i <= maxY; i++) {
      let row = this._floorHoleMatrix[i];
      if (row != null) for (let j = minX; j <= maxX; j++) row[j] = !inverted;
    }
  }
  extractPlanes(heightMap, startX = 0, startY = 0, width = -1, height = -1, highlight = false) {
    let length = heightMap.length;
    let columnCount = heightMap[0]?.length ?? 0;
    let endY = height === -1 ? length : Math.min(length, startY + height);
    let endX = width === -1 ? columnCount : Math.min(columnCount, startX + width);
    let visited = Array.from({ length: endY }, () => Array(endX).fill(false));
    for (let i = startY; i < endY; i++)
      for (let j = startX; j < endX; j++) {
        let tileHeight = heightMap[i]?.[j] ?? RoomPlaneParser.TILE_BLOCKED;
        if (tileHeight < 0 || visited[i]?.[j]) continue;
        let columnEnd;
        let rowEnd;
        let isColumnStartEdge = j === 0 || heightMap[i]?.[j - 1] !== tileHeight;
        let isRowStartEdge = i === 0 || heightMap[i - 1]?.[j] !== tileHeight;
        let isColumnEndEdge;
        let isRowEndEdge = false;
        for (
          columnEnd = j + 1;
          columnEnd < endX &&
          !(
            heightMap[i]?.[columnEnd] !== tileHeight ||
            visited[i]?.[columnEnd] ||
            (i > 0 && (heightMap[i - 1]?.[columnEnd] === tileHeight) === isRowStartEdge)
          );
          columnEnd++
        );
        isColumnEndEdge = columnEnd === columnCount || heightMap[i]?.[columnEnd] !== tileHeight;
        let isRowDone = false;
        for (
          rowEnd = i + 1;
          rowEnd <= endY &&
          !isRowDone &&
          ((isRowEndEdge = rowEnd === length || heightMap[rowEnd]?.[j] !== tileHeight),
          (isRowDone =
            rowEnd === endY ||
            isRowEndEdge ||
            (j > 0 && (heightMap[rowEnd]?.[j - 1] === tileHeight) === isColumnStartEdge) ||
            (columnEnd < columnCount && (heightMap[rowEnd]?.[columnEnd] === tileHeight) === isColumnEndEdge)),
          rowEnd !== length);
          rowEnd++
        ) {
          for (let column = j; column < columnEnd; column++)
            if ((heightMap[rowEnd]?.[column] === tileHeight) === isRowEndEdge) {
              isRowDone = true;
              columnEnd = column;
              break;
            }
          if (isRowDone) break;
        }
        isRowEndEdge ||= rowEnd === length;
        isColumnEndEdge = columnEnd === columnCount || heightMap[i]?.[columnEnd] !== tileHeight;
        for (let k = i; k < rowEnd; k++)
          for (let column = j; column < columnEnd; column++)
            if (visited[k] != null) {
              visited[k][column] = true;
            }
        let originX = j / 4 - 0.5;
        let originY = i / 4 - 0.5;
        let sizeX = (columnEnd - j) / 4;
        let sizeY = (rowEnd - i) / 4;
        this.addFloor(
          new Vector3d(originX + sizeX, originY + sizeY, tileHeight / 4),
          new Vector3d(-sizeX, 0, 0),
          new Vector3d(0, -sizeY, 0),
          isColumnEndEdge,
          isColumnStartEdge,
          isRowEndEdge,
          isRowStartEdge,
          highlight,
        );
      }
  }
  static expandFloorTiles(heightMap) {
    let length = heightMap.length;
    let columnCount = heightMap[0]?.length ?? 0;
    let expanded = Array.from({ length: length * 4 }, () => Array(columnCount * 4).fill(0));
    let rowOffset = 0;
    for (let i = 0; i < length; i++) {
      let columnOffset = 0;
      for (let j = 0; j < columnCount; j++) {
        let tile = heightMap[i]?.[j] ?? RoomPlaneParser.TILE_BLOCKED;
        if (tile < 0 || tile <= 255)
          for (let k = 0; k < 4; k++)
            for (let subColumn = 0; subColumn < 4; subColumn++)
              expanded[rowOffset + k][columnOffset + subColumn] = tile < 0 ? tile : tile * 4;
        else {
          let baseHeight = (tile & 255) * 4;
          let topLeft = baseHeight + ((tile >> 11) & 1) * 3;
          let topRight = baseHeight + ((tile >> 10) & 1) * 3;
          let bottomLeft = baseHeight + ((tile >> 9) & 1) * 3;
          let bottomRight = baseHeight + ((tile >> 8) & 1) * 3;
          for (let k = 0; k < 3; k++) {
            let nextOffset = k + 1;
            expanded[rowOffset][columnOffset + k] = (topLeft * (3 - k) + topRight * k) / 3;
            expanded[rowOffset + 3][columnOffset + nextOffset] =
              (bottomLeft * (3 - nextOffset) + bottomRight * nextOffset) / 3;
            expanded[rowOffset + nextOffset][columnOffset] = (topLeft * (3 - nextOffset) + bottomLeft * nextOffset) / 3;
            expanded[rowOffset + k][columnOffset + 3] = (topRight * (3 - k) + bottomRight * k) / 3;
          }
          expanded[rowOffset + 1][columnOffset + 1] = topLeft > baseHeight ? baseHeight + 2 : baseHeight + 1;
          expanded[rowOffset + 1][columnOffset + 2] = topRight > baseHeight ? baseHeight + 2 : baseHeight + 1;
          expanded[rowOffset + 2][columnOffset + 1] = bottomLeft > baseHeight ? baseHeight + 2 : baseHeight + 1;
          expanded[rowOffset + 2][columnOffset + 2] = bottomRight > baseHeight ? baseHeight + 2 : baseHeight + 1;
        }
        columnOffset += 4;
      }
      rowOffset += 4;
    }
    return expanded;
  }
  static addTileTypes(heightMap) {
    let lastRow = heightMap.length - 1;
    let lastColumn = (heightMap[0]?.length ?? 1) - 1;
    for (let i = 1; i < lastRow; i++)
      for (let j = 1; j < lastColumn; j++) {
        let tile = heightMap[i]?.[j] ?? RoomPlaneParser.TILE_BLOCKED;
        if (tile < 0) continue;
        let topLeft = (heightMap[i - 1]?.[j - 1] ?? 0) & 255;
        let top = (heightMap[i - 1]?.[j] ?? 0) & 255;
        let topRight = (heightMap[i - 1]?.[j + 1] ?? 0) & 255;
        let left = (heightMap[i]?.[j - 1] ?? 0) & 255;
        let right = (heightMap[i]?.[j + 1] ?? 0) & 255;
        let bottomLeft = (heightMap[i + 1]?.[j - 1] ?? 0) & 255;
        let bottom = (heightMap[i + 1]?.[j] ?? 0) & 255;
        let bottomRight = (heightMap[i + 1]?.[j + 1] ?? 0) & 255;
        let nextHeight = tile + 1;
        let cornerMask =
          (topLeft === nextHeight || top === nextHeight || left === nextHeight ? 8 : 0) |
          (topRight === nextHeight || top === nextHeight || right === nextHeight ? 4 : 0) |
          (bottomLeft === nextHeight || bottom === nextHeight || left === nextHeight ? 2 : 0) |
          (bottomRight === nextHeight || bottom === nextHeight || right === nextHeight ? 1 : 0);
        if (cornerMask === 15) {
          cornerMask = 0;
        }
        heightMap[i][j] = tile | (cornerMask << 8);
      }
  }
  static unpadHeightMap(heightMap) {
    heightMap.shift();
    heightMap.pop();
    for (let row of heightMap) {
      row.shift();
      row.pop();
    }
  }
  static padHeightMap(heightMap) {
    for (let row of heightMap) {
      row.push(RoomPlaneParser.TILE_BLOCKED);
      row.unshift(RoomPlaneParser.TILE_BLOCKED);
    }
    let length = heightMap[0]?.length ?? 0;
    let topRow = Array(length).fill(RoomPlaneParser.TILE_BLOCKED);
    let bottomRow = Array(length).fill(RoomPlaneParser.TILE_BLOCKED);
    heightMap.push(bottomRow);
    heightMap.unshift(topRow);
  }
};
