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
  constructor(roomEngine, r = 1) {
    this._roomEngine = roomEngine;
    this._previewRoomId = RoomId.makeRoomPreviewerId(r);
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
    let e = 7;
    let roomPlaneParser = new RoomPlaneParser();
    roomPlaneParser.initializeTileMap(e + 2, e + 2);
    for (let t = 1; t < 1 + e; t++) for (let j = 1; j < 1 + e; j++) roomPlaneParser.setTileHeight(j, t, 0);
    roomPlaneParser.initializeFromTileData();
    this._roomEngine.initializeRoom(this._previewRoomId, roomPlaneParser.getXML());
    roomPlaneParser.dispose();
  }
  reset(e) {
    if (this.isRoomEngineReady) {
      this._roomEngine.disposeObjectFurniture(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID);
      this._roomEngine.disposeObjectWallItem(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID);
      this._roomEngine.disposeObjectUser(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID);
      if (!e) {
        this.updatePreviewRoomView();
      }
    }
    this._currentPreviewObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
  }
  addFurnitureIntoRoom(currentPreviewObjectType, vector3d, stuffData = null, i = null) {
    let s = -1;
    let o = stuffData ?? new LegacyStuffData();
    if (!this.isRoomEngineReady || this._roomEngine == null) return s;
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
        o,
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
      s = RoomPreviewer.PREVIEW_OBJECT_ID;
      let roomObject = this._roomEngine.getRoomObject(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        this._currentPreviewObjectCategory,
      );
      if (roomObject != null) {
        if (i != null) {
          roomObject.getModel()?.setString(RoomObjectVariableEnum.FURNITURE_EXTRAS, i);
        }
        this.applyInvisibleLayerState(roomObject);
      }
      this.updatePreviewRoomView();
    }
    return s;
  }
  canRotatePreviewFurniture() {
    let previewFurnitureAllowedDirections = this.getPreviewFurnitureAllowedDirections();
    return previewFurnitureAllowedDirections != null && previewFurnitureAllowedDirections.length > 1;
  }
  rotatePreviewFurniture(e) {
    let previewFurnitureObject = this.getPreviewFurnitureObject();
    if (previewFurnitureObject == null) return false;
    let validPreviewFurnitureDirection = this.getValidPreviewFurnitureDirection(previewFurnitureObject, e);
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
    let r = this.isPreviewWallItemMirrored(previewWallItemObject.getDirection()?.x ?? 0)
      ? RoomPreviewer.PREVIEW_WALL_ITEM_DEFAULT_DIRECTION
      : RoomPreviewer.PREVIEW_WALL_ITEM_MIRRORED_DIRECTION;
    previewWallItemObject.setDirection(new Vector3d(r));
    this.updatePreviewWallItemLocation(previewWallItemObject);
    this._currentPreviewRectangle = null;
    this.updatePreviewRoomView(true);
    this.updateRoomEngine();
    return true;
  }
  addWallItemIntoRoom(currentPreviewObjectType, vector3d, currentPreviewObjectData) {
    let i = -1;
    if (!this.isRoomEngineReady || this._roomEngine == null) return i;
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
      i = RoomPreviewer.PREVIEW_OBJECT_ID;
      let roomObject = this._roomEngine.getRoomObject(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        this._currentPreviewObjectCategory,
      );
      if (roomObject != null) {
        this.applyInvisibleLayerState(roomObject);
      }
    }
    return i;
  }
  addAvatarIntoRoom(currentPreviewObjectData, r) {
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
          this.updateUserEffect(r),
          this.updateUserPosture("std")),
        this.updatePreviewRoomView(),
        RoomPreviewer.PREVIEW_OBJECT_ID);
  }
  updateUserPosture(e, r = "") {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectUserPosture(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, e, r);
    }
  }
  updateUserGesture(e) {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectUserGesture(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, e);
    }
  }
  updateUserEffect(e) {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectUserEffect(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, e);
    }
  }
  updateObjectUserFigure(e, r = null, t = null, i = false) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? false
      : this._roomEngine.updateObjectUserFigure(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, e, r, t, i);
  }
  updateObjectUserAction(e, r, t = null) {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectUserAction(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, e, r, t);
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
  updateAvatarDirection(e, r) {
    this.updateAvatarDirectionAndLocation(e, r);
  }
  updateAvatarDirectionAndLocation(e, r, vector3d = null) {
    if (!(!this.isRoomEngineReady || this._roomEngine == null)) {
      vector3d ??= new Vector3d(RoomPreviewer.ROOM_VIEW_LOCATION_X, RoomPreviewer.ROOM_VIEW_LOCATION_Y, 0);
      this._roomEngine.updateObjectUser(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        vector3d,
        vector3d,
        false,
        0,
        new Vector3d(e * 45, 0, 0),
        r * 45,
      );
    }
  }
  updateObjectRoom(e = null, r = null, t = null, i = false) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? false
      : this._roomEngine.updateObjectRoom(this._previewRoomId, e, r, t, i);
  }
  updateRoomWallsAndFloorVisibility(e, r = true) {
    if (this.isRoomEngineReady) {
      this._roomEngine?.updateObjectRoomVisibilities(this._previewRoomId, e, r);
    }
  }
  updatePreviewRoomView(e = false) {
    if (
      (this._disableUpdate && !e) ||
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
    let i = this.validatePreviewSize(roomCanvasScreenOffset);
    let canvasOffset = this.getCanvasOffset(i);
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
  set disableRoomEngineUpdate(e) {
    if (this.isRoomEngineReady && this._roomEngine != null) {
      this._roomEngine.disableUpdate = e;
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
    e,
    r,
    vector3d,
    i,
    unknownIHabboRoom1,
    o = 0,
    d = null,
    stuffData = null,
    f = -1,
    l = -1,
    b = null,
  ) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? null
      : this._roomEngine.getGenericRoomObjectImage(e, r, vector3d, i, unknownIHabboRoom1, o, d, stuffData, f, l, b);
  }
  getRoomObjectImage(e, vector3d, t, unknownIHabboRoom1, s = 0) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? null
      : this._roomEngine.getRoomObjectImage(
          this._previewRoomId,
          RoomPreviewer.PREVIEW_OBJECT_ID,
          e,
          vector3d,
          t,
          unknownIHabboRoom1,
          s,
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
  updatePreviewObjectBoundingRectangle(e) {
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
    roomObjectBoundingRectangle.offset(-e.x, -e.y);
    if (this._currentPreviewRectangle == null) {
      this._currentPreviewRectangle = roomObjectBoundingRectangle;
      return;
    }
    let t = this._currentPreviewRectangle.union(roomObjectBoundingRectangle);
    if (
      t.width - this._currentPreviewRectangle.width >
        (this._currentPreviewCanvasWidth - this._currentPreviewRectangle.width) >> 1 ||
      t.height - this._currentPreviewRectangle.height >
        (this._currentPreviewCanvasHeight - this._currentPreviewRectangle.height) >> 1 ||
      this._currentPreviewRectangle.width < 1 ||
      this._currentPreviewRectangle.height < 1
    ) {
      this._currentPreviewRectangle = t;
    }
  }
  validatePreviewSize(e) {
    if (
      this._currentPreviewRectangle == null ||
      this._currentPreviewRectangle.width < 1 ||
      this._currentPreviewRectangle.height < 1 ||
      !this.isRoomEngineReady ||
      this._roomEngine == null
    )
      return e;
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
          e.x >>= 1;
          e.y >>= 1;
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
          e.x >>= 1;
          e.y >>= 1;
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
            e.x <<= 1;
            e.y <<= 1;
          }
        } else {
          if (roomCanvasGeometry != null && !roomCanvasGeometry.isZoomedIn() && !this._currentPreviewNeedsZoomOut) {
            roomCanvasGeometry.performZoomIn();
            this._currentPreviewScale = RoomPreviewer.SCALE_NORMAL;
            e.x <<= 1;
            e.y <<= 1;
          }
        }
      }
    }
    return e;
  }
  getCanvasOffset(e) {
    if (
      this._currentPreviewRectangle == null ||
      this._currentPreviewRectangle.width < 1 ||
      this._currentPreviewRectangle.height < 1
    )
      return e;
    let r = -((this._currentPreviewRectangle.left + this._currentPreviewRectangle.right) >> 1);
    let t = -((this._currentPreviewRectangle.top + this._currentPreviewRectangle.bottom) >> 1);
    let i = (this._currentPreviewCanvasHeight - this._currentPreviewRectangle.height) >> 1;
    if (i > 10) {
      t += Math.min(15, i - 10);
    } else {
      if (this._currentPreviewObjectCategory !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
        t += 5 - Math.max(0, i / 2);
      } else {
        t -= 5 - Math.min(0, i / 2);
      }
    }
    t += this._addViewOffset.y;
    r += this._addViewOffset.x;
    let s = r - e.x;
    let o = t - e.y;
    if (s === 0 && o === 0) return null;
    let d = Math.sqrt(s * s + o * o);
    if (d > 10) {
      r = Math.trunc(e.x + (s * 10) / d);
      t = Math.trunc(e.y + (o * 10) / d);
    }
    return new FlashPoint(r, t);
  }
  onRoomInitialized = __name((e) => {
    if (e.type === RoomEngineEvent.ROOM_INITIALIZED && e.roomId === this._previewRoomId && this._roomEngine != null) {
      this._roomEngine.updateObjectRoom(this._previewRoomId, "110", "99999");
    }
  }, "onRoomInitialized");
  onRoomObjectAdded = __name((e) => {
    if (
      this._roomEngine == null ||
      e.roomId !== this._previewRoomId ||
      e.objectId !== RoomPreviewer.PREVIEW_OBJECT_ID ||
      e.category !== this._currentPreviewObjectCategory
    )
      return;
    this._currentPreviewRectangle = null;
    this._currentPreviewNeedsZoomOut = false;
    let roomObject = this._roomEngine.getRoomObject(e.roomId, e.objectId, e.category);
    if (roomObject != null) {
      this.applyInvisibleLayerState(roomObject);
    }
    if (
      roomObject != null &&
      roomObject.getModel() != null &&
      e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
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
  getValidPreviewFurnitureDirection(roomObjectController, r) {
    if (roomObjectController == null || roomObjectController.getModel() == null) return 0;
    let numberArray =
      roomObjectController.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS) ?? null;
    let i = roomObjectController.getDirection()?.x ?? 0;
    if (numberArray != null && numberArray.length > 0) {
      let s = numberArray.indexOf(i);
      if (s < 0) {
        s = 0;
        for (let o = 0; o < numberArray.length && !(i <= numberArray[o]); o++) s++;
        s %= numberArray.length;
      }
      if (r) {
        s = (s + 1) % numberArray.length;
      } else {
        s = (s - 1 + numberArray.length) % numberArray.length;
      }
      i = numberArray[s];
    }
    return i;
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
  isPreviewWallItemMirrored(e) {
    e = ((e % 360) + 360) % 360;
    return e === RoomPreviewer.PREVIEW_WALL_ITEM_MIRRORED_DIRECTION;
  }
  updatePreviewWallItemLocation(roomObjectController) {
    if (roomObjectController == null || this._roomEngine == null) return;
    let r = this.isPreviewWallItemMirrored(roomObjectController.getDirection()?.x ?? 0);
    let t = r ? RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.y : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.x;
    let i = r ? RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.x : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.y;
    this._roomEngine.updateObjectWallItemLocation(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_OBJECT_ID,
      new Vector3d(t, i, this.getPreviewWallItemZ(roomObjectController)),
    );
  }
  getPreviewWallItemZ(roomObjectController) {
    if (roomObjectController?.getModel() != null) {
      let number = roomObjectController.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z) ?? Number.NaN;
      let number2 = roomObjectController.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Z) ?? Number.NaN;
      if (!Number.isNaN(number) && !Number.isNaN(number2)) return (3.6 - number) / 2 + number2;
    }
    let location = roomObjectController?.getLocation() ?? null;
    return location != null && !Number.isNaN(location.z) ? location.z : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.z;
  }
};
