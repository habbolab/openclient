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
  constructor(e, r = 1) {
    this._roomEngine = e;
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
    let r = new RoomPlaneParser();
    r.initializeTileMap(e + 2, e + 2);
    for (let t = 1; t < 1 + e; t++) for (let i = 1; i < 1 + e; i++) r.setTileHeight(i, t, 0);
    r.initializeFromTileData();
    this._roomEngine.initializeRoom(this._previewRoomId, r.getXML());
    r.dispose();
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
  addFurnitureIntoRoom(e, r, t = null, i = null) {
    let s = -1;
    let o = t ?? new LegacyStuffData();
    if (!this.isRoomEngineReady || this._roomEngine == null) return s;
    if (
      this._currentPreviewObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      this._currentPreviewObjectType === e
    )
      return RoomPreviewer.PREVIEW_OBJECT_ID;
    this.reset(false);
    this._currentPreviewObjectType = e;
    this._currentPreviewObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    this._currentPreviewObjectData = "";
    if (
      this._roomEngine.addObjectFurniture(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        e,
        new Vector3d(RoomPreviewer.ROOM_VIEW_LOCATION_X, RoomPreviewer.ROOM_VIEW_LOCATION_Y, 0),
        r,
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
      let d = this._roomEngine.getRoomObject(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        this._currentPreviewObjectCategory,
      );
      if (d != null) {
        if (i != null) {
          d.getModel()?.setString(RoomObjectVariableEnum.FURNITURE_EXTRAS, i);
        }
        this.applyInvisibleLayerState(d);
      }
      this.updatePreviewRoomView();
    }
    return s;
  }
  canRotatePreviewFurniture() {
    let e = this.getPreviewFurnitureAllowedDirections();
    return e != null && e.length > 1;
  }
  rotatePreviewFurniture(e) {
    let r = this.getPreviewFurnitureObject();
    if (r == null) return false;
    let t = this.getValidPreviewFurnitureDirection(r, e);
    return t === (r.getDirection()?.x ?? 0)
      ? false
      : (r.setDirection(new Vector3d(t)), this.updatePreviewRoomView(true), this.updateRoomEngine(), true);
  }
  hasPreviewWallItem() {
    return this.getPreviewWallItemObject() != null;
  }
  rotatePreviewWallItem() {
    let e = this.getPreviewWallItemObject();
    if (e == null) return false;
    let r = this.isPreviewWallItemMirrored(e.getDirection()?.x ?? 0)
      ? RoomPreviewer.PREVIEW_WALL_ITEM_DEFAULT_DIRECTION
      : RoomPreviewer.PREVIEW_WALL_ITEM_MIRRORED_DIRECTION;
    e.setDirection(new Vector3d(r));
    this.updatePreviewWallItemLocation(e);
    this._currentPreviewRectangle = null;
    this.updatePreviewRoomView(true);
    this.updateRoomEngine();
    return true;
  }
  addWallItemIntoRoom(e, r, t) {
    let i = -1;
    if (!this.isRoomEngineReady || this._roomEngine == null) return i;
    if (
      this._currentPreviewObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM &&
      this._currentPreviewObjectType === e &&
      this._currentPreviewObjectData === t
    )
      return RoomPreviewer.PREVIEW_OBJECT_ID;
    this.reset(false);
    this._currentPreviewObjectType = e;
    this._currentPreviewObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
    this._currentPreviewObjectData = t;
    if (
      this._roomEngine.addObjectWallItem(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        e,
        new Vector3d(0.5, 2.3, 1.8),
        r,
        0,
        t,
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
      let s = this._roomEngine.getRoomObject(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        this._currentPreviewObjectCategory,
      );
      if (s != null) {
        this.applyInvisibleLayerState(s);
      }
    }
    return i;
  }
  addAvatarIntoRoom(e, r) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? -1
      : (this.reset(false),
        (this._currentPreviewObjectType = 1),
        (this._currentPreviewObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER),
        (this._currentPreviewObjectData = e),
        this._roomEngine.addObjectUser(
          this._previewRoomId,
          RoomPreviewer.PREVIEW_OBJECT_ID,
          new Vector3d(RoomPreviewer.ROOM_VIEW_LOCATION_X, RoomPreviewer.ROOM_VIEW_LOCATION_Y, 0),
          new Vector3d(90, 0, 0),
          135,
          1,
          e,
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
  getRoomCanvas(e, r) {
    if (this._roomEngine == null) return null;
    let t = this._roomEngine.createRoomCanvas(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_CANVAS_ID,
      e,
      r,
      this._currentPreviewScale,
    );
    this._roomEngine.setRoomCanvasMask(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, true);
    this._roomEngine
      .getRoomCanvasGeometry(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID)
      ?.adjustLocation(new Vector3d(RoomPreviewer.ROOM_VIEW_LOCATION_X, RoomPreviewer.ROOM_VIEW_LOCATION_Y, 0), 30);
    this._currentPreviewCanvasWidth = e;
    this._currentPreviewCanvasHeight = r;
    return t;
  }
  modifyRoomCanvas(e, r) {
    if (this._roomEngine != null) {
      this._currentPreviewCanvasWidth = e;
      this._currentPreviewCanvasHeight = r;
      this._roomEngine.modifyRoomCanvas(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, e, r);
    }
  }
  set addViewOffset(e) {
    this._addViewOffset = e;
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
    let e = this._roomEngine.getRoomCanvasGeometry(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);
    if (e != null) {
      e.performZoomIn();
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
      let e = this._roomEngine.getRoomCanvasGeometry(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);
      if (e == null) return;
      e.performZoomOut();
    }
    this._currentPreviewScale = RoomPreviewer.SCALE_SMALL;
  }
  updateAvatarDirection(e, r) {
    this.updateAvatarDirectionAndLocation(e, r);
  }
  updateAvatarDirectionAndLocation(e, r, t = null) {
    if (!(!this.isRoomEngineReady || this._roomEngine == null)) {
      t ??= new Vector3d(RoomPreviewer.ROOM_VIEW_LOCATION_X, RoomPreviewer.ROOM_VIEW_LOCATION_Y, 0);
      this._roomEngine.updateObjectUser(
        this._previewRoomId,
        RoomPreviewer.PREVIEW_OBJECT_ID,
        t,
        t,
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
    let r = this._roomEngine.getRoomCanvasScreenOffset(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);
    if (r == null || (this.updatePreviewObjectBoundingRectangle(r), this._currentPreviewRectangle == null)) return;
    let t = this._currentPreviewScale;
    let i = this.validatePreviewSize(r);
    let s = this.getCanvasOffset(i);
    if (s != null) {
      this._roomEngine.setRoomCanvasScreenOffset(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, s);
    }
    if (this._currentPreviewScale !== t) {
      this._currentPreviewRectangle = null;
    }
  }
  set disableUpdate(e) {
    this._disableUpdate = e;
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
  getGenericRoomObjectImage(e, r, t, i, s, o = 0, d = null, c = null, f = -1, l = -1, b = null) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? null
      : this._roomEngine.getGenericRoomObjectImage(e, r, t, i, s, o, d, c, f, l, b);
  }
  getRoomObjectImage(e, r, t, i, s = 0) {
    return !this.isRoomEngineReady || this._roomEngine == null
      ? null
      : this._roomEngine.getRoomObjectImage(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, e, r, t, i, s);
  }
  getRoomObjectCurrentImage() {
    if (!this.isRoomEngineReady || this._roomEngine == null) return null;
    let e = this._roomEngine.getRoomObject(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_OBJECT_ID,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
    );
    return e == null ? null : (e.getVisualization()?.getImage(16777215, -1) ?? null);
  }
  get isRoomEngineReady() {
    return this._roomEngine != null && this._roomEngine.isInitialized;
  }
  checkAutomaticRoomObjectStateChange() {
    if (!this._automaticStateChange || this._roomEngine == null) return;
    let e = getTimer();
    if (e > this._previousAutomaticStateChangeTime + RoomPreviewer.AUTOMATIC_STATE_CHANGE_INTERVAL) {
      this._previousAutomaticStateChangeTime = e;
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
    let r = this._roomEngine.getRoomObjectBoundingRectangle(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_OBJECT_ID,
      this._currentPreviewObjectCategory,
      RoomPreviewer.PREVIEW_CANVAS_ID,
    );
    if (r == null) return;
    r.offset(-(this._currentPreviewCanvasWidth >> 1), -(this._currentPreviewCanvasHeight >> 1));
    r.offset(-e.x, -e.y);
    if (this._currentPreviewRectangle == null) {
      this._currentPreviewRectangle = r;
      return;
    }
    let t = this._currentPreviewRectangle.union(r);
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
    let r = this._roomEngine.getRoomCanvasGeometry(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);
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
        if (r?.isZoomedIn()) {
          r.performZoomOut();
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
          if (r != null && !r.isZoomedIn() && !this._currentPreviewNeedsZoomOut) {
            r.performZoomIn();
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
    let r = this._roomEngine.getRoomObject(e.roomId, e.objectId, e.category);
    if (r != null) {
      this.applyInvisibleLayerState(r);
    }
    if (r != null && r.getModel() != null && e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      this.updatePreviewWallItemLocation(r);
    }
  }, "onRoomObjectAdded");
  applyInvisibleLayerState(e) {
    e?.getModel()?.setNumber(RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER, 1);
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
    let e = this.getPreviewFurnitureObject();
    return e == null || e.getModel() == null
      ? null
      : (e.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS) ?? null);
  }
  getValidPreviewFurnitureDirection(e, r) {
    if (e == null || e.getModel() == null) return 0;
    let t = e.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS) ?? null;
    let i = e.getDirection()?.x ?? 0;
    if (t != null && t.length > 0) {
      let s = t.indexOf(i);
      if (s < 0) {
        s = 0;
        for (let o = 0; o < t.length && !(i <= t[o]); o++) s++;
        s %= t.length;
      }
      if (r) {
        s = (s + 1) % t.length;
      } else {
        s = (s - 1 + t.length) % t.length;
      }
      i = t[s];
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
  updatePreviewWallItemLocation(e) {
    if (e == null || this._roomEngine == null) return;
    let r = this.isPreviewWallItemMirrored(e.getDirection()?.x ?? 0);
    let t = r ? RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.y : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.x;
    let i = r ? RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.x : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.y;
    this._roomEngine.updateObjectWallItemLocation(
      this._previewRoomId,
      RoomPreviewer.PREVIEW_OBJECT_ID,
      new Vector3d(t, i, this.getPreviewWallItemZ(e)),
    );
  }
  getPreviewWallItemZ(e) {
    if (e?.getModel() != null) {
      let t = e.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z) ?? Number.NaN;
      let i = e.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Z) ?? Number.NaN;
      if (!Number.isNaN(t) && !Number.isNaN(i)) return (3.6 - t) / 2 + i;
    }
    let r = e?.getLocation() ?? null;
    return r != null && !Number.isNaN(r.z) ? r.z : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.z;
  }
};
