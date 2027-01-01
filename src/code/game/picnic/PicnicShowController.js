var furnitureCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
var userCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
var signButtonDurationMs = 4500;
var PicnicShowController = class PicnicShowController {
  constructor(desktop, camera, parent, room, assets, roomId, hotelId) {
    this._desktop = desktop;
    this._camera = camera;
    this._parent = parent;
    this._room = room;
    this._assets = assets;
    this._roomId = roomId;
    this._hotelId = hotelId;
  }
  static {
    __name(this, "PicnicShowController");
  }
  _preview = null;
  _active = null;
  _sky = null;
  _show = null;
  _heart = null;
  _cameraEnabled = true;
  _wasSpectator = false;
  _lastFrame_ = -1;
  _heartSigns = new Map();
  static create_(desktop, camera, parent, room, assets) {
    let roomSession = desktop.roomSession;
    if (!roomSession || roomSession.isGameSession || !desktop.roomEngine) return null;
    let property = desktop.config?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? "";
    return isPicnicRoom(property, roomSession.roomId)
      ? new PicnicShowController(desktop, camera, parent, room, assets, roomSession.roomId, property)
      : null;
  }
  preview(mode) {
    if (mode === "stop") {
      if (this._preview) {
        this.dispose();
      }
      return;
    }
    let picnicTime = this._desktop.sessionDataManager?.picnicTime;
    if (picnicTime != null && this.getActiveStop(picnicTime)) return;
    this.dispose();
    let stop = mode === "staff" ? sydneyStop : mode;
    this._preview = {
      ...stop,
      start: performance.now(),
      staff: mode === "staff",
      seed: stop.start,
      durationMs: mode === "staff" ? staffPreviewDurationMs : 6e4,
    };
  }
  getActiveStop(picnicTime) {
    let stop = findActiveStop(picnicTime, this._hotelId);
    return stop && picnicTime >= stop.start ? stop : null;
  }
  update() {
    let roomSession = this._desktop.roomSession;
    if (roomSession?.roomId !== this._roomId || !this._desktop.roomEngine) {
      this.dispose();
      return;
    }
    let picnicTime = this._desktop.sessionDataManager?.picnicTime;
    let activeStop = picnicTime != null ? this.getActiveStop(picnicTime) : null;
    let previewElapsedMs = this._preview ? performance.now() - this._preview.start : 0;
    if (this._preview && (activeStop || previewElapsedMs >= this._preview.durationMs)) {
      this.dispose();
    }
    let currentStop = activeStop ?? this._preview;
    if (this._active && this._active !== currentStop) {
      this.dispose();
    }
    let { width: parent, height: parent2 } = this._parent;
    if (parent <= 0 || parent2 <= 0 || !this._room.parent || !currentStop) return;
    this._active = currentStop;
    let showTimeMs = activeStop && picnicTime != null ? picnicTime - activeStop.start : Math.floor(previewElapsedMs);
    if (!this._sky || this._sky.width !== parent || this._sky.height !== parent2) {
      this._sky?.dispose();
      this._sky = new PicnicSky(this._room, parent, parent2, this._assets);
      this._lastFrame_ = -1;
    }
    if (!this._show) {
      let seedTimeMs = (this._preview?.seed ?? currentStop.start) + 3e4 - 1e4;
      let crowdSeed = this._roomId ^ (seedTimeMs / 1e3);
      let crowd = this._preview?.staff
        ? null
        : new PicnicCrowd(
            roomSession.userDataManager,
            crowdSeed,
            (userId) => this._desktop.sessionDataManager?.isBlocked(userId) ?? true,
            () => (roomSession.isSpectatorMode ? null : (this._desktop.sessionDataManager?.userId ?? 0)),
          );
      this._show = new PicnicShow(currentStop, this._preview?.staff ? this._assets : void 0, crowd);
    }
    this._show.crowd?.prepare(this._desktop.avatarRenderManager_, showTimeMs / 1e3);
    let isSpectatorMode = roomSession.isSpectatorMode;
    let widget = this._desktop.getWidget(RoomWidgetEnum.ROOM_QUEUE);
    if (widget instanceof RoomQueueWidget) {
      widget.setCompact(isSpectatorMode);
    }
    if (this._cameraEnabled) {
      this._wasSpectator ||= isSpectatorMode;
      let cameraProgress = this._wasSpectator ? 1 : smoothstep(showTimeMs, 1200, 4600);
      let { unit: sky } = this._sky;
      let cameraScale = (0.39 - 0.19 * cameraProgress) * sky;
      let roomCanvasIsFlipped = this._desktop.roomEngine.getRoomCanvasIsFlipped(
        this._roomId,
        this._desktop.getFirstCanvasId(),
      );
      let cameraDepth = ((1 + 2.0625 * cameraProgress) * sky) / cameraScale;
      let vector3d = new Vector3d(17, 17 + 1 / 3, roomCanvasIsFlipped ? -cameraDepth : cameraDepth);
      let durationMs = this._show.durationMs;
      let cameraBlend = smoothstep(showTimeMs, 0, 850) * (1 - smoothstep(showTimeMs, durationMs - 2500, durationMs));
      this._cameraEnabled = this._camera.applyShowCamera(vector3d, cameraScale, cameraBlend);
    }
    if (
      !isSpectatorMode &&
      showTimeMs < signButtonDurationMs &&
      this._desktop.config?.getBoolean("avatar.signs.enabled")
    ) {
      this._heart ??= new PicnicHeartButton(this._desktop, this._parent, this._assets);
    } else {
      if (this._heart) {
        this._heart.dispose();
        this._heart = null;
      }
    }
    let frame = Math.floor(((showTimeMs + 0.5) * 30) / 1e3);
    if (frame !== this._lastFrame_ || this._show.crowd?.needsRedraw) {
      this.draw(this._sky, this._show, showTimeMs);
      this._lastFrame_ = frame;
    }
  }
  draw(sky, show, showTimeMs) {
    let roomEngine = this._desktop.roomEngine;
    let roomId = this._roomId;
    let firstCanvasId = this._desktop.getFirstCanvasId();
    let roomScale =
      roomEngine.getRoomCanvasScale(roomId, firstCanvasId) *
      (roomEngine.getRoomCanvasIsFlipped(roomId, firstCanvasId) ? -1 : 1);
    let lamps = [];
    let guests = [];
    let buildings = [];
    let roomObjectCount = roomEngine.getRoomObjectCount(roomId, furnitureCategory);
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex = roomEngine.getRoomObjectWithIndex(roomId, i, furnitureCategory);
      if (!roomObjectWithIndex) continue;
      if (roomObjectWithIndex.getType() === "ads_background" && roomObjectWithIndex.getState(0) === 0) {
        let visualization = roomObjectWithIndex.getVisualization();
        if (!(visualization instanceof FurnitureRoomBackgroundVisualization)) continue;
        let roomObjectScreenLocation = roomEngine.getRoomObjectScreenLocation(
          roomId,
          roomObjectWithIndex.getId(),
          furnitureCategory,
          firstCanvasId,
        );
        if (!roomObjectScreenLocation) continue;
        for (let j = 0; j < visualization.spriteCount; j++) {
          let sprite = visualization.getSprite(j);
          if (!sprite?.visible || sprite.tag !== "branded_image" || !sprite.width) continue;
          let libraryAssetName = sprite.libraryAssetName;
          let imageName = libraryAssetName.slice(libraryAssetName.lastIndexOf("/") + 1);
          let screenX = roomObjectScreenLocation.x + sprite.offsetX * roomScale;
          let screenY = roomObjectScreenLocation.y + sprite.offsetY * roomScale;
          buildings.push({
            ...sky.toSkyPoint(screenX, screenY),
            name: imageName,
            scale: (roomScale * sprite.width) / (512 * sky.unit),
          });
        }
        continue;
      }
      let isLamp = roomObjectWithIndex.getType() === "room_info15_lamp1";
      if (!isLamp && roomObjectWithIndex.getType() !== "room_pcnc15_blanket") continue;
      let roomObjectScreenLocation = roomEngine.getRoomObjectScreenLocation(
        roomId,
        roomObjectWithIndex.getId(),
        furnitureCategory,
        firstCanvasId,
      );
      if (!roomObjectScreenLocation) continue;
      let footY = roomObjectScreenLocation.y;
      let boundingRectangle = roomObjectWithIndex.getVisualization()?.boundingRectangle;
      if (boundingRectangle) {
        roomObjectScreenLocation.x += (boundingRectangle.x + boundingRectangle.width / 2) * roomScale;
        roomObjectScreenLocation.y +=
          (boundingRectangle.y + boundingRectangle.height * (isLamp ? 0.22 : 0.5)) * roomScale;
      }
      (isLamp ? lamps : guests).push(
        sky.toSkyPoint(
          roomObjectScreenLocation.x,
          roomObjectScreenLocation.y,
          isLamp ? footY : roomObjectScreenLocation.y,
        ),
      );
    }
    if (showTimeMs < signButtonDurationMs) {
      let roomObjectCount = roomEngine.getRoomObjectCount(roomId, userCategory);
      for (let i = 0; i < roomObjectCount; i++) {
        let roomObjectWithIndex = roomEngine.getRoomObjectWithIndex(roomId, i, userCategory);
        if (!(
          roomObjectWithIndex?.getType() !== RoomObjectUserTypes.USER ||
          roomObjectWithIndex.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_SIGN) !== 11
        )) {
          if (this._heartSigns.get(roomObjectWithIndex.getId())?.instance !== roomObjectWithIndex.getInstanceId()) {
            this._heartSigns.set(roomObjectWithIndex.getId(), {
              instance: roomObjectWithIndex.getInstanceId(),
              time: showTimeMs,
            });
          }
        }
      }
    }
    if (this._heartSigns.size && (showTimeMs < 7150 || showTimeMs >= 33200)) {
      let roomCanvasGeometry = roomEngine.getRoomCanvasGeometry(roomId, firstCanvasId);
      let signOffsetY =
        (100 * roomScale * (roomCanvasGeometry?.scale ?? RoomGeometry.SCALE_ZOOMED_IN)) / RoomGeometry.SCALE_ZOOMED_IN;
      for (let [userId, heartSign] of this._heartSigns) {
        if (roomEngine.getRoomObject(roomId, userId, userCategory)?.getInstanceId() !== heartSign.instance) continue;
        let roomObjectScreenLocation = roomEngine.getRoomObjectScreenLocation(
          roomId,
          userId,
          userCategory,
          firstCanvasId,
        );
        if (roomObjectScreenLocation) {
          guests.push({
            ...sky.toSkyPoint(
              roomObjectScreenLocation.x,
              roomObjectScreenLocation.y - signOffsetY,
              roomObjectScreenLocation.y,
            ),
            startMs: heartSign.time,
            ownAvatar: userId === this._desktop.roomSession?.ownUserRoomId,
          });
        }
      }
    }
    sky.draw(show, showTimeMs, guests, lamps, buildings);
  }
  dispose() {
    this._preview = null;
    this._active = null;
    if (!this._show) return;
    this._heart?.dispose();
    this._heart = null;
    this._sky?.dispose();
    this._sky = null;
    this._show.dispose();
    this._show = null;
    this._camera.releaseShowCamera();
    this._cameraEnabled = true;
    this._wasSpectator = false;
    this._heartSigns.clear();
    let widget = this._desktop.getWidget(RoomWidgetEnum.ROOM_QUEUE);
    if (widget instanceof RoomQueueWidget) {
      widget.setCompact(false);
    }
  }
};
