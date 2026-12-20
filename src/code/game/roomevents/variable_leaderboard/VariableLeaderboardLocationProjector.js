var VariableLeaderboardLocationProjector = class {
  static {
    __name(this, "VariableLeaderboardLocationProjector");
  }
  static BASE_GEOMETRY_SCALE = 64;
  static MIN_OFFSET_X = -32;
  static MAX_OFFSET_X = 32;
  static X_AXIS = new Vector3d(1, 0, 0);
  static Y_AXIS = new Vector3d(0, 1, 0);
  static project(roomEngine, roomId, variableLeaderboardLocationData, viewWidth, viewHeight, canvasId = -1) {
    if (
      roomEngine == null ||
      variableLeaderboardLocationData == null ||
      roomEngine.getRoomCanvasGeometry(roomId, canvasId) == null
    )
      return null;
    let anchor = this.projectTileCenter(
      roomEngine,
      roomId,
      variableLeaderboardLocationData.tileX,
      variableLeaderboardLocationData.tileY,
      viewWidth,
      viewHeight,
      canvasId,
    );
    if (anchor == null) return null;
    let scale = this.getScale(roomEngine, roomId, canvasId);
    anchor.x += variableLeaderboardLocationData.offsetX * scale;
    anchor.y -= variableLeaderboardLocationData.altitude * scale;
    return anchor;
  }
  static getWindowPosition(anchor, windowWidth, windowHeight) {
    return anchor == null ? null : new FlashPoint(anchor.x - windowWidth / 2, anchor.y - windowHeight);
  }
  static getScreenAnchor(windowPosition, windowWidth, windowHeight) {
    return windowPosition == null
      ? null
      : new FlashPoint(windowPosition.x + windowWidth / 2, windowPosition.y + windowHeight);
  }
  static unproject(roomEngine, roomId, screenPoint, viewWidth, viewHeight, canvasId = -1) {
    if (roomEngine == null || screenPoint == null) return null;
    let roomCanvasGeometry = roomEngine.getRoomCanvasGeometry(roomId, canvasId);
    if (roomCanvasGeometry == null) return null;
    let scale = this.getScale(roomEngine, roomId, canvasId);
    if (scale === 0) return null;
    let roomCanvasScale = roomEngine.getRoomCanvasScale(roomId, canvasId);
    let roomCanvasScreenOffset = roomEngine.getRoomCanvasScreenOffset(roomId, canvasId);
    if (roomCanvasScale === 0 || roomCanvasScreenOffset == null) return null;
    let flashPoint = new FlashPoint(
      (screenPoint.x - roomCanvasScreenOffset.x) / roomCanvasScale - viewWidth / 2,
      (screenPoint.y - roomCanvasScreenOffset.y) / roomCanvasScale - viewHeight / 2,
    );
    let planePosition = roomCanvasGeometry.getPlanePosition(
      flashPoint,
      new Vector3d(0, 0, 0),
      this.X_AXIS,
      this.Y_AXIS,
    );
    if (planePosition == null) return null;
    let tileX = Math.floor(planePosition.x) | 0;
    let tileY = Math.floor(planePosition.y) | 0;
    let tileCenter = this.projectTileCenter(roomEngine, roomId, tileX, tileY, viewWidth, viewHeight, canvasId);
    if (tileCenter == null) return null;
    let rawOffsetX = (screenPoint.x - tileCenter.x) / scale;
    let offsetX = Math.round(rawOffsetX) | 0;
    if (offsetX < this.MIN_OFFSET_X || offsetX > this.MAX_OFFSET_X) {
      let nextXCenter = this.projectTileCenter(roomEngine, roomId, tileX + 1, tileY, viewWidth, viewHeight, canvasId);
      let nextYCenter = this.projectTileCenter(roomEngine, roomId, tileX, tileY + 1, viewWidth, viewHeight, canvasId);
      if (nextXCenter == null || nextYCenter == null) return null;
      let stepX = (nextXCenter.x - tileCenter.x) / scale;
      let stepY = (nextYCenter.x - tileCenter.x) / scale;
      let useXAxis = Math.abs(stepX) >= Math.abs(stepY);
      let step = useXAxis ? stepX : stepY;
      if (step === 0) return null;
      let tileShift = Math.round(rawOffsetX / step) | 0;
      if (tileShift === 0) {
        tileShift = rawOffsetX * step > 0 ? 1 : -1;
      }
      if (useXAxis) {
        tileX = (tileX + tileShift) | 0;
      } else {
        tileY = (tileY + tileShift) | 0;
      }
      tileCenter = this.projectTileCenter(roomEngine, roomId, tileX, tileY, viewWidth, viewHeight, canvasId);
      if (tileCenter == null) return null;
      offsetX = Math.round((screenPoint.x - tileCenter.x) / scale) | 0;
    }
    let altitude = Math.round((tileCenter.y - screenPoint.y) / scale) | 0;
    return new VariableLeaderboardLocationData(tileX, tileY, offsetX, altitude);
  }
  static projectTileCenter(roomEngine, roomId, tileX, tileY, viewWidth, viewHeight, canvasId) {
    let roomCanvasGeometry = roomEngine.getRoomCanvasGeometry(roomId, canvasId);
    let roomCanvasScreenOffset = roomEngine.getRoomCanvasScreenOffset(roomId, canvasId);
    if (roomCanvasGeometry == null || roomCanvasScreenOffset == null) return null;
    let screenPoint = roomCanvasGeometry.getScreenPoint(new Vector3d((tileX | 0) + 0.5, (tileY | 0) + 0.5, 0));
    if (screenPoint == null) return null;
    let roomCanvasScale = roomEngine.getRoomCanvasScale(roomId, canvasId);
    screenPoint.x = (screenPoint.x + viewWidth / 2) * roomCanvasScale + roomCanvasScreenOffset.x;
    screenPoint.y = (screenPoint.y + viewHeight / 2) * roomCanvasScale + roomCanvasScreenOffset.y;
    return screenPoint;
  }
  static getScale(roomEngine, roomId, canvasId = -1) {
    return (
      (roomEngine.getRoomCanvasGeometry(roomId, canvasId).scale / this.BASE_GEOMETRY_SCALE) *
      Math.abs(roomEngine.getRoomCanvasScale(roomId, canvasId))
    );
  }
};
