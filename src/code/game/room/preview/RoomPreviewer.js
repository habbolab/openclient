var RoomPreviewer = class RoomPreviewer {
  static {
    __name(this, "RoomPreviewer");
  }
  static PREVIEW_CANVAS_ID = 1;
  static PREVIEW_OBJECT_ID = 1;
  static ROOM_VIEW_LOCATION_X = 2;
  static ROOM_VIEW_LOCATION_Y = 2;
  static PREVIEW_WALL_ITEM_LOCATION = new Vector3d(0.5, 2.3, 1.8);
  static PREVIEW_WALL_ITEM_DEFAULT_DIRECTION = 90;
  static PREVIEW_WALL_ITEM_MIRRORED_DIRECTION = 180;
  static ALLOWED_IMAGE_CUT = 0.25;
  static SCALE_NORMAL = 64;
  static SCALE_SMALL = 32;
  static AUTOMATIC_STATE_CHANGE_INTERVAL = 2500;
  _roomEngine;
  _previewRoomId;
  _currentPreviewObjectType = 0;
  _currentPreviewObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
  _currentPreviewObjectData = "";
  _currentPreviewRectangle = null;
  _currentPreviewCanvasWidth = 0;
  _currentPreviewCanvasHeight = 0;
  _currentPreviewScale = RoomPreviewer.SCALE_NORMAL;
  _currentPreviewNeedsZoomOut = false;
  _automaticStateChange = false;
  _previousAutomaticStateChangeTime = 0;
  _addViewOffset = new FlashPoint(0, 0);
  _disableUpdate = false;
  constructor(roomEngine, previewerId = 1) {
    this._roomEngine = roomEngine;
    this._previewRoomId = RoomId.makeRoomPreviewerId(previewerId);
    if (this._roomEngine != null) {
      this._roomEngine.events.addEventListener?.(RoomEngineObjectEvent.ADDED, this.onRoomObjectAdded);
      this._roomEngine.events.addEventListener?.(RoomEngineObjectEvent.CONTENT_UPDATED, this.onRoomObjectAdded);
      this._roomEngine.events.addEventListener?.(RoomEngineEvent.ROOM_INITIALIZED, this.onRoomInitialized);
    }
  }
  dispose() {
    this.reset(true);
    // patch 004-room-previewer-dispose
    let engine = this._roomEngine;
    if (engine?.disposeRoom != null && engine._bufferedRoomObjectModelDataManager != null) {
      let events = engine.events;
      let own = events != null && Object.prototype.hasOwnProperty.call(events, "dispatchEvent");
      let dispatch = events?.dispatchEvent;
      if (events != null) events.dispatchEvent = void 0;
      try {
        engine.disposeRoom(this._previewRoomId);
      } finally {
        if (events != null) {
          if (own) events.dispatchEvent = dispatch;
          else delete events.dispatchEvent;
        }
      }
    }
    // end patch 004-room-previewer-dispose
    if (this._roomEngine?.events != null) {
      this._roomEngine.events.removeEventListener?.(RoomEngineObjectEvent.ADDED, this.onRoomObjectAdded);
      this._roomEngine.events.removeEventListener?.(RoomEngineObjectEvent.CONTENT_UPDATED, this.onRoomObjectAdded);
      this._roomEngine.events.removeEventListener?.(RoomEngineEvent.ROOM_INITIALIZED, this.onRoomInitialized);
    }
  }
  createRoomForPreviews() {
    if (this._roomEngine == null) return;
    let size = 7;
    let roomPlaneParser = new RoomPlaneParser();
    roomPlaneParser.initializeTileMap(size + 2, size + 2);
    for (let i = 1; i < 1 + size; i++) for (let j = 1; j < 1 + size; j++) roomPlaneParser.setTileHeight(j, i, 0);
    roomPlaneParser.initializeFromTileData();
    this._roomEngine.initializeRoom(this._previewRoomId, roomPlaneParser.getXML());
    roomPlaneParser.dispose();
  }
  reset(skipViewUpdate) {
    if (this.isRoomEngineReady) {
      this._roomEngine.disposeObjectFurniture(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID);
      this._roomEngine.disposeObjectWallItem(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID);
      this._roomEngine.disposeObjectUser(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID);
      if (!skipViewUpdate) {
        this.updatePreviewRoomView();
      }
    }
    this._currentPreviewObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
  }
  addFurnitureIntoRoom(currentPreviewObjectType, vector3d, stuffData = null, extras = null) {
    let objectId = -1;
    let data = stuffData ?? new LegacyStuffData();
    if (!this.isRoomEngineReady || this._roomEngine == null) return objectId;
    if (
      this._currentPreviewObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      this._currentPreviewObjectType === currentPreviewObjectType
    )
      return RoomPreviewer.PREVIEW_OBJECT_ID;
    this.reset(false);
    this._currentPreviewObjectType = currentPreviewObjectType;
    this._currentPreviewObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    this._currentPreviewObjectData = "";
    if (
      this._roomEngine.addObjectFurniture(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        currentPreviewObjectType,
        new Vector3d(RoomPreviewer.ROOM_VIEW_LOCATION_X, RoomPreviewer.ROOM_VIEW_LOCATION_Y, 0),
        vector3d,
        0,
        data,
        Number.NaN,
        -1,
        0,
        0,
        "",
        true,
        false,
      )
    ) {
      this._previousAutomaticStateChangeTime = getTimer();
      this._automaticStateChange = true;
      objectId = RoomPreviewer.PREVIEW_OBJECT_ID;
      let roomObject = this._roomEngine.getRoomObject(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        this._currentPreviewObjectCategory,
      );
      if (roomObject != null) {
        if (extras != null) {
          roomObject.getModel()?.setString(RoomObjectVariableEnum.FURNITURE_EXTRAS, extras);
        }
        this.applyInvisibleLayerState(roomObject);
      }
      this.updatePreviewRoomView();
    }
    return objectId;
  }
  canRotatePreviewFurniture() {
    let previewFurnitureAllowedDirections = this.getPreviewFurnitureAllowedDirections();
    return previewFurnitureAllowedDirections != null && previewFurnitureAllowedDirections.length > 1;
  }
  rotatePreviewFurniture(forward) {
    let previewFurnitureObject = this.getPreviewFurnitureObject();
    if (previewFurnitureObject == null) return false;
    let validPreviewFurnitureDirection = this.getValidPreviewFurnitureDirection(previewFurnitureObject, forward);
    return validPreviewFurnitureDirection === (previewFurnitureObject.getDirection()?.x ?? 0)
      ? false
      : (previewFurnitureObject.setDirection(new Vector3d(validPreviewFurnitureDirection)),
        this.updatePreviewRoomView(true),
        this.updateRoomEngine(),
        true);
  }
  hasPreviewWallItem() {
    return this.getPreviewWallItemObject() != null;
  }
  rotatePreviewWallItem() {
    let previewWallItemObject = this.getPreviewWallItemObject();
    if (previewWallItemObject == null) return false;
    let direction = this.isPreviewWallItemMirrored(previewWallItemObject.getDirection()?.x ?? 0)
      ? RoomPreviewer.PREVIEW_WALL_ITEM_DEFAULT_DIRECTION
      : RoomPreviewer.PREVIEW_WALL_ITEM_MIRRORED_DIRECTION;
    previewWallItemObject.setDirection(new Vector3d(direction));
    this.updatePreviewWallItemLocation(previewWallItemObject);
    this._currentPreviewRectangle = null;
    this.updatePreviewRoomView(true);
    this.updateRoomEngine();
    return true;
  }
  addWallItemIntoRoom(currentPreviewObjectType, vector3d, currentPreviewObjectData) {
    let objectId = -1;
    if (!this.isRoomEngineReady || this._roomEngine == null) return objectId;
    if (
      this._currentPreviewObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM &&
      this._currentPreviewObjectType === currentPreviewObjectType &&
      this._currentPreviewObjectData === currentPreviewObjectData
    )
      return RoomPreviewer.PREVIEW_OBJECT_ID;
    this.reset(false);
    this._currentPreviewObjectType = currentPreviewObjectType;
    this._currentPreviewObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
    this._currentPreviewObjectData = currentPreviewObjectData;
    if (
      this._roomEngine.addObjectWallItem(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        currentPreviewObjectType,
        new Vector3d(0.5, 2.3, 1.8),
        vector3d,
        0,
        currentPreviewObjectData,
        0,
        0,
        "",
        -1,
        false,
      )
    ) {
      this._previousAutomaticStateChangeTime = getTimer();
      this._automaticStateChange = true;
      objectId = RoomPreviewer.PREVIEW_OBJECT_ID;
      let roomObject = this._roomEngine.getRoomObject(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        this._currentPreviewObjectCategory,
      );
      if (roomObject != null) {
        this.applyInvisibleLayerState(roomObject);
      }
    }
    return objectId;
  }
  addAvatarIntoRoom(currentPreviewObjectData, effectId) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? -1
      : (this.reset(false),
        (this._currentPreviewObjectType = 1),
        (this._currentPreviewObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER),
        (this._currentPreviewObjectData = currentPreviewObjectData),
        this._roomEngine.addObjectUser(
          this._previewRoomId,
          RoomPreviewer.PREVIEW_OBJECT_ID,
          new Vector3d(RoomPreviewer.ROOM_VIEW_LOCATION_X, RoomPreviewer.ROOM_VIEW_LOCATION_Y, 0),
          new Vector3d(90, 0, 0),
          135,
          1,
          currentPreviewObjectData,
        ) &&
          ((this._previousAutomaticStateChangeTime = getTimer()),
          (this._automaticStateChange = true),
          this.updateUserGesture(1),
          this.updateUserEffect(effectId),
          this.updateUserPosture("std")),
        this.updatePreviewRoomView(),
        RoomPreviewer.PREVIEW_OBJECT_ID);
  }
  updateUserPosture(posture, parameter = "") {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectUserPosture(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        posture,
        parameter,
      );
    }
  }
  updateUserGesture(gesture) {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectUserGesture(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, gesture);
    }
  }
  updateUserEffect(effectId) {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectUserEffect(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, effectId);
    }
  }
  updateObjectUserFigure(figure, gender = null, race = null, isRiding = false) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? false
      : this._roomEngine.updateObjectUserFigure(
          this._previewRoomId,
          RoomPreviewer.PREVIEW_OBJECT_ID,
          figure,
          gender,
          race,
          isRiding,
        );
  }
  updateObjectUserAction(action, value, parameter = null) {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectUserAction(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        action,
        value,
        parameter,
      );
    }
  }
  changeRoomObjectState() {
    if (this.isRoomEngineReady && this._roomEngine != null) {
      this._automaticStateChange = false;
      if (this._currentPreviewObjectCategory !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
        this._roomEngine.changeObjectState(
          this._previewRoomId,
          RoomPreviewer.PREVIEW_OBJECT_ID,
          this._currentPreviewObjectCategory,
        );
      }
    }
  }
  getRoomCanvas(currentPreviewCanvasWidth, currentPreviewCanvasHeight) {
    if (this._roomEngine == null) return null;
    let roomCanvas = this._roomEngine.createRoomCanvas(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_CANVAS_ID,
      currentPreviewCanvasWidth,
      currentPreviewCanvasHeight,
      this._currentPreviewScale,
    );
    this._roomEngine.setRoomCanvasMask(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, true);
    this._roomEngine
      .getRoomCanvasGeometry(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID)
      ?.adjustLocation(new Vector3d(RoomPreviewer.ROOM_VIEW_LOCATION_X, RoomPreviewer.ROOM_VIEW_LOCATION_Y, 0), 30);
    this._currentPreviewCanvasWidth = currentPreviewCanvasWidth;
    this._currentPreviewCanvasHeight = currentPreviewCanvasHeight;
    return roomCanvas;
  }
  modifyRoomCanvas(currentPreviewCanvasWidth, currentPreviewCanvasHeight) {
    if (this._roomEngine != null) {
      this._currentPreviewCanvasWidth = currentPreviewCanvasWidth;
      this._currentPreviewCanvasHeight = currentPreviewCanvasHeight;
      this._roomEngine.modifyRoomCanvas(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_CANVAS_ID,
        currentPreviewCanvasWidth,
        currentPreviewCanvasHeight,
      );
    }
  }
  set addViewOffset(addViewOffset) {
    this._addViewOffset = addViewOffset;
  }
  get addViewOffset() {
    return this._addViewOffset;
  }
  zoomIn() {
    if (!this.isRoomEngineReady || this._roomEngine == null) {
      this._currentPreviewScale = RoomPreviewer.SCALE_NORMAL;
      return;
    }
    if (this._roomEngine.getBoolean("zoom.enabled")) {
      this._roomEngine.setRoomCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, 1);
    }
    let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_CANVAS_ID,
    );
    if (roomCanvasGeometry != null) {
      roomCanvasGeometry.performZoomIn();
      this._currentPreviewScale = RoomPreviewer.SCALE_NORMAL;
    }
  }
  zoomOut() {
    if (!this.isRoomEngineReady || this._roomEngine == null) {
      this._currentPreviewScale = RoomPreviewer.SCALE_SMALL;
      return;
    }
    if (this._roomEngine.getBoolean("zoom.enabled"))
      this._roomEngine.setRoomCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, 0.5);
    else {
      let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_CANVAS_ID,
      );
      if (roomCanvasGeometry == null) return;
      roomCanvasGeometry.performZoomOut();
    }
    this._currentPreviewScale = RoomPreviewer.SCALE_SMALL;
  }
  updateAvatarDirection(direction, headDirection) {
    this.updateAvatarDirectionAndLocation(direction, headDirection);
  }
  updateAvatarDirectionAndLocation(direction, headDirection, vector3d = null) {
    if (!(!this.isRoomEngineReady || this._roomEngine == null)) {
      vector3d ??= new Vector3d(RoomPreviewer.ROOM_VIEW_LOCATION_X, RoomPreviewer.ROOM_VIEW_LOCATION_Y, 0);
      this._roomEngine.updateObjectUser(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        vector3d,
        vector3d,
        false,
        0,
        new Vector3d(direction * 45, 0, 0),
        headDirection * 45,
      );
    }
  }
  updateObjectRoom(floorType = null, wallType = null, landscapeType = null, skipRoomVariables = false) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? false
      : this._roomEngine.updateObjectRoom(this._previewRoomId, floorType, wallType, landscapeType, skipRoomVariables);
  }
  updateRoomWallsAndFloorVisibility(wallsVisible, floorVisible = true) {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectRoomVisibilities(this._previewRoomId, wallsVisible, floorVisible);
    }
  }
  updatePreviewRoomView(forceUpdate = false) {
    if (
      (this._disableUpdate && !forceUpdate) ||
      (this.checkAutomaticRoomObjectStateChange(), !this.isRoomEngineReady || this._roomEngine == null)
    )
      return;
    let roomCanvasScreenOffset = this._roomEngine.getRoomCanvasScreenOffset(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_CANVAS_ID,
    );
    if (
      roomCanvasScreenOffset == null ||
      (this.updatePreviewObjectBoundingRectangle(roomCanvasScreenOffset), this._currentPreviewRectangle == null)
    )
      return;
    let currentPreviewScale = this._currentPreviewScale;
    let validatedOffset = this.validatePreviewSize(roomCanvasScreenOffset);
    let canvasOffset = this.getCanvasOffset(validatedOffset);
    if (canvasOffset != null) {
      this._roomEngine.setRoomCanvasScreenOffset(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, canvasOffset);
    }
    if (this._currentPreviewScale !== currentPreviewScale) {
      this._currentPreviewRectangle = null;
    }
  }
  set disableUpdate(disableUpdate) {
    this._disableUpdate = disableUpdate;
  }
  set disableRoomEngineUpdate(disableUpdate) {
    if (this.isRoomEngineReady && this._roomEngine != null) {
      this._roomEngine.disableUpdate = disableUpdate;
    }
  }
  get previewRoomId() {
    return this._previewRoomId;
  }
  updateRoomEngine() {
    if (this.isRoomEngineReady) {
      this._roomEngine?.runUpdate_();
    }
  }
  getGenericRoomObjectImage(
    type,
    param,
    vector3d,
    size,
    unknownIHabboRoom1,
    color = 0,
    extras = null,
    stuffData = null,
    state = -1,
    updateCount = -1,
    posture = null,
  ) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? null
      : this._roomEngine.getGenericRoomObjectImage(
          type,
          param,
          vector3d,
          size,
          unknownIHabboRoom1,
          color,
          extras,
          stuffData,
          state,
          updateCount,
          posture,
        );
  }
  getRoomObjectImage(category, vector3d, size, unknownIHabboRoom1, color = 0) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? null
      : this._roomEngine.getRoomObjectImage(
          this._previewRoomId,
          RoomPreviewer.PREVIEW_OBJECT_ID,
          category,
          vector3d,
          size,
          unknownIHabboRoom1,
          color,
        );
  }
  getRoomObjectCurrentImage() {
    if (!this.isRoomEngineReady || this._roomEngine == null) return null;
    let roomObject = this._roomEngine.getRoomObject(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_OBJECT_ID,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
    );
    return roomObject == null ? null : (roomObject.getVisualization()?.getImage(16777215, -1) ?? null);
  }
  get isRoomEngineReady() {
    return this._roomEngine != null && this._roomEngine.isInitialized;
  }
  checkAutomaticRoomObjectStateChange() {
    if (!this._automaticStateChange || this._roomEngine == null) return;
    let timer = getTimer();
    if (timer > this._previousAutomaticStateChangeTime + RoomPreviewer.AUTOMATIC_STATE_CHANGE_INTERVAL) {
      this._previousAutomaticStateChangeTime = timer;
      if (this.isRoomEngineReady) {
        this._roomEngine.changeObjectState(
          this._previewRoomId,
          RoomPreviewer.PREVIEW_OBJECT_ID,
          this._currentPreviewObjectCategory,
        );
      }
    }
  }
  updatePreviewObjectBoundingRectangle(canvasOffset) {
    if (this._roomEngine == null) return;
    let roomObjectBoundingRectangle = this._roomEngine.getRoomObjectBoundingRectangle(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_OBJECT_ID,
      this._currentPreviewObjectCategory,
      RoomPreviewer.PREVIEW_CANVAS_ID,
    );
    if (roomObjectBoundingRectangle == null) return;
    roomObjectBoundingRectangle.offset(
      -(this._currentPreviewCanvasWidth >> 1),
      -(this._currentPreviewCanvasHeight >> 1),
    );
    roomObjectBoundingRectangle.offset(-canvasOffset.x, -canvasOffset.y);
    if (this._currentPreviewRectangle == null) {
      this._currentPreviewRectangle = roomObjectBoundingRectangle;
      return;
    }
    let unionRectangle = this._currentPreviewRectangle.union(roomObjectBoundingRectangle);
    if (
      unionRectangle.width - this._currentPreviewRectangle.width >
        (this._currentPreviewCanvasWidth - this._currentPreviewRectangle.width) >> 1 ||
      unionRectangle.height - this._currentPreviewRectangle.height >
        (this._currentPreviewCanvasHeight - this._currentPreviewRectangle.height) >> 1 ||
      this._currentPreviewRectangle.width < 1 ||
      this._currentPreviewRectangle.height < 1
    ) {
      this._currentPreviewRectangle = unionRectangle;
    }
  }
  validatePreviewSize(offset) {
    if (
      this._currentPreviewRectangle == null ||
      this._currentPreviewRectangle.width < 1 ||
      this._currentPreviewRectangle.height < 1 ||
      !this.isRoomEngineReady ||
      this._roomEngine == null
    )
      return offset;
    let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_CANVAS_ID,
    );
    if (
      this._currentPreviewRectangle.width > this._currentPreviewCanvasWidth * (1 + RoomPreviewer.ALLOWED_IMAGE_CUT) ||
      this._currentPreviewRectangle.height > this._currentPreviewCanvasHeight * (1 + RoomPreviewer.ALLOWED_IMAGE_CUT)
    ) {
      if (this._roomEngine.getBoolean("zoom.enabled")) {
        if (this._roomEngine.getRoomCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID) !== 0.5) {
          this._roomEngine.setRoomCanvasScale(
            this._previewRoomId,
            RoomPreviewer.PREVIEW_CANVAS_ID,
            0.5,
            null,
            null,
            false,
            false,
            true,
          );
          this._currentPreviewScale = RoomPreviewer.SCALE_SMALL;
          this._currentPreviewNeedsZoomOut = true;
          offset.x >>= 1;
          offset.y >>= 1;
          this._currentPreviewRectangle.left >>= 2;
          this._currentPreviewRectangle.right >>= 2;
          this._currentPreviewRectangle.top >>= 2;
          this._currentPreviewRectangle.bottom >>= 2;
        }
      } else {
        if (roomCanvasGeometry?.isZoomedIn()) {
          roomCanvasGeometry.performZoomOut();
          this._currentPreviewScale = RoomPreviewer.SCALE_SMALL;
          this._currentPreviewNeedsZoomOut = true;
          offset.x >>= 1;
          offset.y >>= 1;
          this._currentPreviewRectangle.left >>= 2;
          this._currentPreviewRectangle.right >>= 2;
          this._currentPreviewRectangle.top >>= 2;
          this._currentPreviewRectangle.bottom >>= 2;
        }
      }
    } else {
      if (
        this._currentPreviewRectangle.width << 1 <
          this._currentPreviewCanvasWidth * (1 + RoomPreviewer.ALLOWED_IMAGE_CUT) - 5 &&
        this._currentPreviewRectangle.height << 1 <
          this._currentPreviewCanvasHeight * (1 + RoomPreviewer.ALLOWED_IMAGE_CUT) - 5
      ) {
        if (this._roomEngine.getBoolean("zoom.enabled")) {
          if (
            this._roomEngine.getRoomCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID) !== 1 &&
            !this._currentPreviewNeedsZoomOut
          ) {
            this._roomEngine.setRoomCanvasScale(
              this._previewRoomId,
              RoomPreviewer.PREVIEW_CANVAS_ID,
              1,
              null,
              null,
              false,
              false,
              true,
            );
            this._currentPreviewScale = RoomPreviewer.SCALE_NORMAL;
            offset.x <<= 1;
            offset.y <<= 1;
          }
        } else {
          if (roomCanvasGeometry != null && !roomCanvasGeometry.isZoomedIn() && !this._currentPreviewNeedsZoomOut) {
            roomCanvasGeometry.performZoomIn();
            this._currentPreviewScale = RoomPreviewer.SCALE_NORMAL;
            offset.x <<= 1;
            offset.y <<= 1;
          }
        }
      }
    }
    return offset;
  }
  getCanvasOffset(currentOffset) {
    if (
      this._currentPreviewRectangle == null ||
      this._currentPreviewRectangle.width < 1 ||
      this._currentPreviewRectangle.height < 1
    )
      return currentOffset;
    let targetX = -((this._currentPreviewRectangle.left + this._currentPreviewRectangle.right) >> 1);
    let targetY = -((this._currentPreviewRectangle.top + this._currentPreviewRectangle.bottom) >> 1);
    let freeHeight = (this._currentPreviewCanvasHeight - this._currentPreviewRectangle.height) >> 1;
    if (freeHeight > 10) {
      targetY += Math.min(15, freeHeight - 10);
    } else {
      if (this._currentPreviewObjectCategory !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
        targetY += 5 - Math.max(0, freeHeight / 2);
      } else {
        targetY -= 5 - Math.min(0, freeHeight / 2);
      }
    }
    targetY += this._addViewOffset.y;
    targetX += this._addViewOffset.x;
    let deltaX = targetX - currentOffset.x;
    let deltaY = targetY - currentOffset.y;
    if (deltaX === 0 && deltaY === 0) return null;
    let distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    if (distance > 10) {
      targetX = Math.trunc(currentOffset.x + (deltaX * 10) / distance);
      targetY = Math.trunc(currentOffset.y + (deltaY * 10) / distance);
    }
    return new FlashPoint(targetX, targetY);
  }
  onRoomInitialized = __name((event) => {
    if (
      event.type === RoomEngineEvent.ROOM_INITIALIZED &&
      event.roomId === this._previewRoomId &&
      this._roomEngine != null
    ) {
      this._roomEngine.updateObjectRoom(this._previewRoomId, "110", "99999");
    }
  }, "onRoomInitialized");
  onRoomObjectAdded = __name((event) => {
    if (
      this._roomEngine == null ||
      event.roomId !== this._previewRoomId ||
      event.objectId !== RoomPreviewer.PREVIEW_OBJECT_ID ||
      event.category !== this._currentPreviewObjectCategory
    )
      return;
    this._currentPreviewRectangle = null;
    this._currentPreviewNeedsZoomOut = false;
    let roomObject = this._roomEngine.getRoomObject(event.roomId, event.objectId, event.category);
    if (roomObject != null) {
      this.applyInvisibleLayerState(roomObject);
    }
    if (
      roomObject != null &&
      roomObject.getModel() != null &&
      event.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
    ) {
      this.updatePreviewWallItemLocation(roomObject);
    }
  }, "onRoomObjectAdded");
  applyInvisibleLayerState(roomObject) {
    roomObject?.getModel()?.setNumber(RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER, 1);
  }
  getPreviewFurnitureObject() {
    return !this.isRoomEngineReady ||
      this._currentPreviewObjectCategory !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
      ? null
      : this._roomEngine?.getRoomObject(
          this._previewRoomId,
          RoomPreviewer.PREVIEW_OBJECT_ID,
          this._currentPreviewObjectCategory,
        );
  }
  getPreviewFurnitureAllowedDirections() {
    let previewFurnitureObject = this.getPreviewFurnitureObject();
    return previewFurnitureObject == null || previewFurnitureObject.getModel() == null
      ? null
      : (previewFurnitureObject.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS) ??
          null);
  }
  getValidPreviewFurnitureDirection(roomObjectController, forward) {
    if (roomObjectController == null || roomObjectController.getModel() == null) return 0;
    let numberArray =
      roomObjectController.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS) ?? null;
    let direction = roomObjectController.getDirection()?.x ?? 0;
    if (numberArray != null && numberArray.length > 0) {
      let index = numberArray.indexOf(direction);
      if (index < 0) {
        index = 0;
        for (let i = 0; i < numberArray.length && !(direction <= numberArray[i]); i++) index++;
        index %= numberArray.length;
      }
      if (forward) {
        index = (index + 1) % numberArray.length;
      } else {
        index = (index - 1 + numberArray.length) % numberArray.length;
      }
      direction = numberArray[index];
    }
    return direction;
  }
  getPreviewWallItemObject() {
    return !this.isRoomEngineReady ||
      this._currentPreviewObjectCategory !== RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      ? null
      : this._roomEngine?.getRoomObject(
          this._previewRoomId,
          RoomPreviewer.PREVIEW_OBJECT_ID,
          this._currentPreviewObjectCategory,
        );
  }
  isPreviewWallItemMirrored(direction) {
    direction = ((direction % 360) + 360) % 360;
    return direction === RoomPreviewer.PREVIEW_WALL_ITEM_MIRRORED_DIRECTION;
  }
  updatePreviewWallItemLocation(roomObjectController) {
    if (roomObjectController == null || this._roomEngine == null) return;
    let isMirrored = this.isPreviewWallItemMirrored(roomObjectController.getDirection()?.x ?? 0);
    let x = isMirrored ? RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.y : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.x;
    let y = isMirrored ? RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.x : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.y;
    this._roomEngine.updateObjectWallItemLocation(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_OBJECT_ID,
      new Vector3d(x, y, this.getPreviewWallItemZ(roomObjectController)),
    );
  }
  getPreviewWallItemZ(roomObjectController) {
    if (roomObjectController?.getModel() != null) {
      let sizeZ = roomObjectController.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z) ?? Number.NaN;
      let centerZ = roomObjectController.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Z) ?? Number.NaN;
      if (!Number.isNaN(sizeZ) && !Number.isNaN(centerZ)) return (3.6 - sizeZ) / 2 + centerZ;
    }
    let location = roomObjectController?.getLocation() ?? null;
    return location != null && !Number.isNaN(location.z) ? location.z : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.z;
  }
};
