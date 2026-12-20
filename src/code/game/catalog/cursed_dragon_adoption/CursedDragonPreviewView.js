var CursedDragonPreviewView = class CursedDragonPreviewView {
  constructor(controller, window) {
    this._controller = controller;
    this._window = window;
    this._roomEngine = controller.roomEngine;
    this._previewer = this.previewWidget.widget.roomPreviewer;
    this._previewer.disableUpdate = true;
    this.previewWidget.visible = false;
  }
  static {
    __name(this, "CursedDragonPreviewView");
  }
  static CANVAS_ID = 1;
  static PET_TYPE = 37;
  static ZOOM = 2;
  static ANIMATION_CYCLE_MS = 24e3;
  static PERCH_Y = 18;
  _roomEngine;
  _previewer;
  _canvas = null;
  _background = null;
  _previewUsersCreated = false;
  _visible = false;
  _animationTimeMs = 0;
  _postures = [null, null];
  _disposed = false;
  show() {
    if (!this._visible) {
      this._visible = true;
      this._animationTimeMs = 0;
      this._controller.registerUpdateReceiver(this, 1);
      this.update(0);
    }
  }
  hide() {
    if (this._visible) {
      this._visible = false;
      this._controller.removeUpdateReceiver(this);
      this.previewWidget.visible = false;
      if (this._previewUsersCreated && this._previewer?.isRoomEngineReady) {
        this._roomEngine.disposeObjectUser(this._previewer.previewRoomId, 1);
        this._roomEngine.disposeObjectUser(this._previewer.previewRoomId, 2);
      }
      this._previewUsersCreated = false;
    }
  }
  update(deltaTime) {
    deltaTime >>>= 0;
    !(!this._visible || !this._previewer.isRoomEngineReady) &&
      ((this._canvas === null && !this.initializeCanvas()) ||
        (this._previewUsersCreated ||
          (this.addPet(1, 0, 2, this.bluePackage),
          this.addPet(2, 1, 4, this.purplePackage),
          (this._previewUsersCreated = true),
          (this._postures[0] = this._postures[1] = "")),
        !(
          this._roomEngine.getPetColor(CursedDragonPreviewView.PET_TYPE, 0) === null ||
          this._roomEngine.getPetColor(CursedDragonPreviewView.PET_TYPE, 1) === null
        ) &&
          ((this.previewWidget.visible = true),
          (this._animationTimeMs =
            ((this._animationTimeMs + deltaTime) % CursedDragonPreviewView.ANIMATION_CYCLE_MS) >>> 0),
          this.setPosture(
            1,
            this._animationTimeMs >= 3e3 && this._animationTimeMs < 7e3
              ? "flm"
              : this._animationTimeMs >= 11e3 && this._animationTimeMs < 17e3
                ? "eat"
                : "std",
          ),
          this.setPosture(
            2,
            this._animationTimeMs >= 5e3 && this._animationTimeMs < 9e3
              ? "flm"
              : this._animationTimeMs >= 13e3 && this._animationTimeMs < 19e3
                ? "eat"
                : "std",
          ))));
  }
  initializeCanvas() {
    let displayObject = this.previewWidget.rootWindow.findChildByName("room_canvas").getDisplayObject();
    let canvasSprite = displayObject instanceof FlashSprite ? displayObject : null;
    if (
      canvasSprite === null ||
      this._roomEngine.getRoomCanvasGeometry(this._previewer.previewRoomId, CursedDragonPreviewView.CANVAS_ID) ===
        null ||
      this.sceneBackground.bitmapData === null ||
      this.bluePackage.bitmapData === null ||
      this.purplePackage.bitmapData === null
    )
      return false;
    this._canvas = canvasSprite;
    this._previewer.modifyRoomCanvas(
      this.previewWidget.width / CursedDragonPreviewView.ZOOM,
      this.previewWidget.height / CursedDragonPreviewView.ZOOM,
    );
    this._previewer.updateRoomWallsAndFloorVisibility(false, false);
    this._roomEngine.setRoomCanvasScreenOffset(
      this._previewer.previewRoomId,
      CursedDragonPreviewView.CANVAS_ID,
      new FlashPoint(),
    );
    canvasSprite.scaleX = canvasSprite.scaleY = CursedDragonPreviewView.ZOOM;
    canvasSprite.mouseEnabled = canvasSprite.mouseChildren = false;
    let bitmapData = new BitmapData(this.previewWidget.width, this.previewWidget.height, false, 0);
    this.drawWindowBitmap(bitmapData, this.sceneBackground);
    this.drawWindowBitmap(bitmapData, this.bluePackage);
    this.drawWindowBitmap(bitmapData, this.purplePackage);
    this._background = new Bitmap(bitmapData);
    this._background._pixelSnapping = "auto";
    this._background.scaleX = this._background.scaleY = 1 / CursedDragonPreviewView.ZOOM;
    canvasSprite.addChildAt(this._background, 0);
    canvasSprite.blendMode = BlendMode.LAYER;
    return true;
  }
  drawWindowBitmap(bitmapData, staticBitmapWrapperWindow) {
    let position = this.relativePosition(staticBitmapWrapperWindow);
    bitmapData.draw(
      staticBitmapWrapperWindow.bitmapData,
      new FlashMatrix(staticBitmapWrapperWindow.zoomX, 0, 0, staticBitmapWrapperWindow.zoomY, position.x, position.y),
      null,
      null,
      null,
      false,
    );
  }
  addPet(userId, paletteId, direction, staticBitmapWrapperWindow) {
    let position = this.relativePosition(staticBitmapWrapperWindow);
    position.x += staticBitmapWrapperWindow.width / 2;
    position.y += CursedDragonPreviewView.PERCH_Y * staticBitmapWrapperWindow.zoomY;
    let roomCanvasGeometry = this._roomEngine.getRoomCanvasGeometry(
      this._previewer.previewRoomId,
      CursedDragonPreviewView.CANVAS_ID,
    );
    let flashPoint = new FlashPoint(
      position.x / CursedDragonPreviewView.ZOOM - ((this.previewWidget.width / CursedDragonPreviewView.ZOOM / 2) | 0),
      position.y / CursedDragonPreviewView.ZOOM - ((this.previewWidget.height / CursedDragonPreviewView.ZOOM / 2) | 0),
    );
    let planePosition = roomCanvasGeometry.getPlanePosition(
      flashPoint,
      new Vector3d(),
      new Vector3d(1, 0, 0),
      new Vector3d(0, 1, 0),
    );
    this._roomEngine.addObjectUser(
      this._previewer.previewRoomId,
      userId,
      new Vector3d(planePosition.x, planePosition.y, 0),
      new Vector3d(direction * 45),
      direction * 45,
      RoomObjectUserTypes.getTypeId(RoomObjectUserTypes.PET),
      CursedDragonPreviewView.PET_TYPE + " " + paletteId + " ffffff",
    );
    this._roomEngine.updateObjectUserPosture(this._previewer.previewRoomId, userId, "std");
  }
  setPosture(userId, posture) {
    if (this._postures[userId - 1] !== posture) {
      this._postures[userId - 1] = posture;
      this._roomEngine.updateObjectUserPosture(this._previewer.previewRoomId, userId, posture);
    }
  }
  relativePosition(windowModel) {
    let flashPoint = new FlashPoint();
    let previewPosition = new FlashPoint();
    windowModel.getGlobalPosition(flashPoint);
    this.previewWidget.getGlobalPosition(previewPosition);
    return flashPoint.subtract(previewPosition);
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this.hide();
      this._disposed = true;
      if (this._background !== null) {
        this._background.parent?.removeChild(this._background);
        this._background.bitmapData.dispose();
        this._background.bitmapData = null;
        this._background = null;
      }
      if (this._previewer?.isRoomEngineReady) {
        this._roomEngine.disposeRoom(this._previewer.previewRoomId);
      }
      this._canvas = null;
      this._previewer = null;
      this._roomEngine = null;
      this._window = null;
      this._controller = null;
    }
  }
  get previewWidget() {
    return this._window.findChildByName("dragon_live_preview");
  }
  get sceneBackground() {
    return this._window.findChildByName("scene_background");
  }
  get bluePackage() {
    return this._window.findChildByName("blue_package");
  }
  get purplePackage() {
    return this._window.findChildByName("purple_package");
  }
};
