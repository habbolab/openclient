var CinematicController = class CinematicController {
  static {
    __name(this, "CinematicController");
  }
  static LETTERBOX_FADE_MS = 350;
  static EFFECT_FADE_MS = 200;
  static MIN_EFFECT_DURATION_MS = 1e3;
  static FOLLOW_SPEED_RATE = 6;
  static FOLLOW_MIN_SPEED_PIXELS = 60;
  _disposed = false;
  _desktop;
  _assets;
  _view = null;
  _cameraParentContainer = null;
  _cinematicRoomSprite = null;
  _containerWidth = 0;
  _containerHeight = 0;
  _messageEvents;
  _purchasePending = [];
  _effects = [];
  _darkness = null;
  _speechControllers = [];
  _isCinematicActive = false;
  _showCameraScale = null;
  _showCameraSkipped = false;
  _keepRoomSpeechVisible = false;
  _isChatVisibleDuringCinematic = false;
  _isZoomAllowedDuringCinematic = false;
  _isSkippableByAll = false;
  _canModifyWired = false;
  _savedCanvasScale = 0;
  _savedGeometryScale = 0;
  _letterboxProgress = 0;
  _moveStartFocus = new FlashPoint();
  _moveTarget = null;
  _moveOffsetObjectId = 0;
  _moveOffsetObjectCategory = 0;
  _moveObjectOffset = null;
  _moveDurationMs = 0;
  _moveElapsedMs = 0;
  _moveEasing = Transitions.getTransition(Transitions.LINEAR);
  _followObjectId = -1;
  _followObjectCategory = 0;
  _zoomStartScale = 0;
  _zoomTargetScale = 0;
  _zoomDurationMs = 0;
  _zoomElapsedMs = 0;
  _isRestoringView = false;
  _shakeDurationMs = 0;
  _shakeElapsedMs = 0;
  _shakeAmplitude = 0;
  constructor(desktop, assets) {
    this._desktop = desktop;
    this._assets = assets;
    this._messageEvents = [
      new WiredCinematicOperationsMessageEvent((event) => {
        if (event instanceof WiredCinematicOperationsMessageEvent) {
          this.onCinematicOperations(event);
        }
      }),
      new WiredPermissionsEvent((event) => {
        if (event instanceof WiredPermissionsEvent) {
          this.onWiredPermissions(event);
        }
      }),
    ];
    for (let messageEvent of this._messageEvents) this._desktop.connection?.addMessageEvent(messageEvent);
  }
  get isChatInputSuppressed() {
    return this._isCinematicActive && !this._keepRoomSpeechVisible;
  }
  get isRoomZoomAllowed() {
    return !this._isCinematicActive || this._isZoomAllowedDuringCinematic;
  }
  get canSkip() {
    return (
      this._showCameraScale != null ||
      (this._isCinematicActive &&
        (this._isSkippableByAll || (this._canModifyWired && !this._desktop.roomSession.playTestMode)))
    );
  }
  skip() {
    if (this._showCameraScale != null) {
      this.skipShowCamera();
    } else {
      if (this.canSkip) {
        this._desktop.connection?.send(new WiredCinematicSkipMessageComposer());
      }
    }
  }
  applyShowCamera(roomPosition, cameraScale, blend) {
    if (this._showCameraSkipped) {
      this._showCameraSkipped = false;
      return false;
    }
    if (
      this._cameraParentContainer == null ||
      this._isCinematicActive ||
      this._isRestoringView ||
      this._letterboxProgress > 0 ||
      this._effects.length > 0 ||
      this._darkness != null ||
      this._speechControllers.length > 0
    )
      return false;
    let roomCanvasGeometry = this.engine.getRoomCanvasGeometry(this.roomId, this.canvasId);
    let screenPoint = roomCanvasGeometry?.getScreenPoint(roomPosition);
    if (roomCanvasGeometry == null || screenPoint == null) {
      this.releaseShowCamera();
      return false;
    }
    let roomCanvasScale = this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
    if (this._showCameraScale == null) {
      this._desktop.cancelAnimatedRoomZoom();
      this._showCameraScale = roomCanvasScale;
      this.ensureView().setSkipButtonVisible(true);
      this.engine.setCinematicCameraActive(this.roomId, true, true, true, true, true);
    }
    let targetScale = (cameraScale * RoomGeometry.SCALE_ZOOMED_IN) / roomCanvasGeometry.scale;
    let blendedScale = this._showCameraScale * Math.pow(targetScale / this._showCameraScale, blend);
    if (blendedScale !== roomCanvasScale) {
      this.setScale(blendedScale);
    }
    this.engine.setCinematicCameraOffset(this.roomId, new FlashPoint(), this.canvasId);
    let roomCanvasScreenOffset = this.engine.getRoomCanvasScreenOffset(this.roomId, this.canvasId);
    let offset = this.focusOffset(screenPoint);
    offset.x =
      Math.round(roomCanvasScreenOffset.x + (offset.x - roomCanvasScreenOffset.x) * blend) - roomCanvasScreenOffset.x;
    offset.y =
      Math.round(roomCanvasScreenOffset.y + (offset.y - roomCanvasScreenOffset.y) * blend) - roomCanvasScreenOffset.y;
    this.engine.setCinematicCameraOffset(this.roomId, offset, this.canvasId);
    return true;
  }
  releaseShowCamera() {
    this._showCameraSkipped = false;
    let savedScale = this._showCameraScale;
    this._showCameraScale = null;
    if (savedScale != null) {
      this._view?.setSkipButtonVisible(false);
      if (this.engine != null) {
        this.engine.setCinematicCameraOffset(this.roomId, new FlashPoint(), this.canvasId);
        if (this.engine.getRoomCanvasScale(this.roomId, this.canvasId) !== savedScale) {
          this.setScale(savedScale);
        }
        this.engine.setCinematicCameraActive(this.roomId, false);
      }
    }
  }
  skipShowCamera() {
    if (this._showCameraScale != null) {
      this.releaseShowCamera();
      this._showCameraSkipped = true;
    }
  }
  captureRoomCanvas(bitmapData, matrix) {
    bitmapData.fillRect(bitmapData.rect, this._desktop.roomBackgroundColor);
    return this.engine.snapshotRoomCanvasToBitmap(this.roomId, this.canvasId, bitmapData, matrix, false);
  }
  snapshotLitObjects(bitmapData, center) {
    if (this._darkness == null) return false;
    let map = new Map();
    let roomObject;
    if (this._darkness.shape === CinematicDarknessState.DARKNESS_SHAPE_TARGET_OBJECT) {
      roomObject = this.engine.getRoomObject(this.roomId, this._darkness.targetId, this._darkness.targetCategory);
      if (roomObject != null) {
        map.set(roomObject, 1);
      }
    } else {
      let radiusX = this._darkness.radius * this.darknessRadiusScale;
      let radiusY = radiusX * this._darkness.verticalScale;
      for (let category of [
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      ]) {
        let roomObjectCount = this.engine.getRoomObjectCount(this.roomId, category);
        for (let i = 0; i < roomObjectCount; i++) {
          roomObject = this.engine.getRoomObjectWithIndex(this.roomId, i, category);
          if (roomObject == null) continue;
          let roomObjectScreenLocation = this.engine.getRoomObjectScreenLocation(
            this.roomId,
            roomObject.getId(),
            category,
            this.canvasId,
          );
          if (roomObjectScreenLocation != null) {
            let normalizedX = (roomObjectScreenLocation.x - center.x) / radiusX;
            let normalizedY = (roomObjectScreenLocation.y - center.y) / radiusY;
            let falloff = this._darkness.getLightLevel(
              Math.sqrt(normalizedX * normalizedX + normalizedY * normalizedY),
            );
            if (falloff > 0) {
              map.set(roomObject, falloff);
            }
          }
        }
      }
    }
    return this.engine.renderRoomCanvasLightMask(this.roomId, this.canvasId, bitmapData, map);
  }
  onWiredPermissions(event) {
    this._canModifyWired = event.getParser().canModify;
  }
  initializeView(cameraParentContainer, cinematicRoomSprite) {
    this._cameraParentContainer = cameraParentContainer;
    this._cinematicRoomSprite = cinematicRoomSprite;
    this._containerWidth = cameraParentContainer.width;
    this._containerHeight = cameraParentContainer.height;
    this.engine.events?.addEventListener?.(RoomEngineObjectEvent.REMOVED, this.onCinematicObjectRemoved);
    this.engine.events?.addEventListener?.(RoomEngineEvent.CINEMATIC_CAMERA_MANUAL_ZOOM, this.onManualZoom);
    for (let operation of this._purchasePending) this.processOperation(operation);
    this._purchasePending.length = 0;
  }
  dispose() {
    if (!this._disposed) {
      this.releaseShowCamera();
      for (let messageEvent of this._messageEvents) this._desktop.connection?.removeMessageEvent(messageEvent);
      if (this.engine != null) {
        this.engine.events?.removeEventListener?.(RoomEngineEvent.CINEMATIC_CAMERA_MANUAL_ZOOM, this.onManualZoom);
        this.engine.events?.removeEventListener?.(RoomEngineObjectEvent.REMOVED, this.onCinematicObjectRemoved);
        this.engine.setCinematicCameraOffset(this.roomId, new FlashPoint(), this.canvasId);
        if ((this._isCinematicActive || this._isRestoringView) && this._view != null) {
          this.restoreCanvasScale();
        }
        this.engine.setCinematicCameraActive(this.roomId, false);
        this.engine.removeMouseEventsDisabledRect("cinematic.top");
        this.engine.removeMouseEventsDisabledRect("cinematic.bottom");
      }
      this._isCinematicActive = false;
      this.updateReservedCount();
      for (let speech of this._speechControllers) speech.dispose();
      this._speechControllers.length = 0;
      if (this._view != null) {
        this._view.dispose();
        this._view = null;
      }
      this._messageEvents.length = 0;
      this._purchasePending.length = 0;
      this._effects.length = 0;
      this._darkness = null;
      this._disposed = true;
      this._cameraParentContainer = null;
      this._cinematicRoomSprite = null;
    }
  }
  onCinematicOperations(event) {
    let parser = event.getParser();
    if (parser != null && parser.roomId === this.roomId)
      for (let operation of parser.operations)
        if (this._cameraParentContainer == null) {
          this._purchasePending.push(operation);
        } else {
          this.processOperation(operation);
        }
  }
  ensureView() {
    return (this._view ??= new CinematicCameraView(
      this,
      this._cameraParentContainer,
      this._cinematicRoomSprite,
      this._desktop.layoutManager.getChatContainer(),
      this._assets,
      this._desktop.windowManager,
    ));
  }
  processOperation(operation) {
    if (!(
      !this._isCinematicActive &&
      operation.actionCode !== CinematicOperation.CINEMATIC_OPERATION_START &&
      operation.actionCode !== CinematicOperation.STOP &&
      operation.actionCode !== CinematicOperation.FX &&
      operation.actionCode !== CinematicOperation.CINEMATIC_OPERATION_DARKNESS
    )) {
      switch (
        (this.skipShowCamera(),
        this.ensureView(),
        this.engine.setCinematicCameraOffset(this.roomId, new FlashPoint(), this.canvasId),
        operation.actionCode)
      ) {
        case CinematicOperation.CINEMATIC_OPERATION_START:
          if (!this._isCinematicActive && !this._isRestoringView) {
            this._savedCanvasScale = this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
            this._savedGeometryScale = this.geometry.scale;
          }
          this._isCinematicActive = true;
          this._isRestoringView = false;
          this._isChatVisibleDuringCinematic = operation.getBoolean(7);
          this._keepRoomSpeechVisible = this._isChatVisibleDuringCinematic && operation.getBoolean(1);
          this._isZoomAllowedDuringCinematic = operation.getBoolean(2);
          this._isSkippableByAll = operation.getBoolean(6);
          this.engine.setCinematicCameraActive(
            this.roomId,
            true,
            operation.getBoolean(0),
            this._isZoomAllowedDuringCinematic,
            operation.getBoolean(8),
            operation.getBoolean(9),
          );
          this.startZoomTransition(operation.getInt(3) / 100, operation.getInt(4));
          this.updateReservedCount();
          break;
        case CinematicOperation.STOP:
          for (let speech of this._speechControllers) speech.close();
          if (operation.getBoolean(1)) {
            this.clearEffects();
            if (this._darkness != null) {
              this.fadeDarkness(0);
            }
          }
          if (!this._isCinematicActive) break;
          this._isCinematicActive = false;
          this._moveTarget = null;
          this._followObjectId = -1;
          this._shakeDurationMs = 0;
          this._isRestoringView = true;
          this.engine.setCinematicCameraActive(this.roomId, true, true, true, true, true);
          this.startZoomTransition(
            (this._savedCanvasScale * this._savedGeometryScale) / this.geometry.scale,
            operation.getInt(0),
          );
          if (this._zoomDurationMs === 0) {
            this.finishRestoringView();
          }
          this.updateReservedCount();
          break;
        case CinematicOperation.CINEMATIC_OPERATION_SHAKE:
          if (!this._isCinematicActive) break;
          this._shakeDurationMs = operation.getInt(0);
          this._shakeElapsedMs = 0;
          this._shakeAmplitude = operation.getInt(1);
          break;
        case CinematicOperation.MOVE:
          if (!this._isCinematicActive) break;
          this._followObjectId = -1;
          this._moveStartFocus = this.getFocusPoint();
          this._moveTarget = new Vector3d(
            operation.getInt(2) / 1e3,
            operation.getInt(3) / 1e3,
            operation.getInt(4) / 1e3,
          );
          this._moveOffsetObjectCategory = operation.getInt(5);
          this._moveOffsetObjectId = operation.getInt(6);
          this._moveObjectOffset = null;
          this._moveDurationMs = Math.max(100, operation.getInt(0));
          this._moveElapsedMs = 0;
          let transitions = [
            Transitions.LINEAR,
            Transitions.LINEAR,
            Transitions.EASE_IN,
            Transitions.EASE_OUT,
            Transitions.EASE_IN_OUT,
          ];
          this._moveEasing = Transitions.getTransition(transitions[operation.getInt(1)]);
          break;
        case CinematicOperation.CINEMATIC_OPERATION_FOLLOW:
          if (!this._isCinematicActive) break;
          this._moveTarget = null;
          this._followObjectCategory = operation.getInt(0);
          this._followObjectId = operation.getInt(1);
          break;
        case CinematicOperation.ZOOM:
          if (!this._isCinematicActive) break;
          this.startZoomTransition(operation.getInt(1) / 100, operation.getInt(0));
          break;
        case CinematicOperation.FX:
          this.onEffectOperation(operation);
          break;
        case CinematicOperation.CINEMATIC_OPERATION_DARKNESS:
          this.onDarknessOperation(operation);
          break;
        case CinematicOperation.CINEMATIC_OPERATION_SHOW_SPEECH:
        case CinematicOperation.CINEMATIC_OPERATION_HIDE_SPEECH:
          this.onSpeechOperation(operation);
          break;
      }
      this.update(0);
    }
  }
  onDarknessOperation(operation) {
    let active = operation.getInt(0) === CinematicDarknessState.DARKNESS_ACTION_ENABLE;
    if (this._darkness == null) {
      if (!active) return;
      this._darkness = new CinematicDarknessState();
    }
    let duration = operation.getInt(5) === CinematicDarknessState.DARKNESS_TRANSITION_SLOW ? 1 : 0.2;
    this.fadeDarkness(active ? operation.getInt(1) / 100 : 0, duration);
    if (active) {
      let previousCenter = this._darkness.opacity > 0 ? this.darknessCenter : null;
      this._darkness.targetCategory = operation.getInt(6);
      this._darkness.targetId = operation.getInt(7);
      this._darkness.shape = operation.getInt(3);
      this._darkness.centerOffsetX = this._darkness.centerOffsetY = 0;
      let radius = operation.getInt(2);
      let verticalScale =
        this._darkness.shape === CinematicDarknessState.DARKNESS_SHAPE_ELLIPSE_AREA || this._darkness.followsTarget
          ? 0.5
          : 1;
      let innerRatioCode = operation.getInt(4);
      let innerRatio =
        innerRatioCode === CinematicDarknessState.DARKNESS_EDGE_HARD
          ? 224
          : innerRatioCode === CinematicDarknessState.DARKNESS_EDGE_SOFT
            ? 64
            : 0;
      if (this._darkness.opacity === 0) {
        this._darkness.radius = radius;
        this._darkness.verticalScale = verticalScale;
        this._darkness.innerRatio = innerRatio;
      }
      let darknessCenter = this.darknessCenter;
      if (previousCenter != null && darknessCenter != null) {
        let scale = this.geometry.scale * this.signedCanvasScale;
        this._darkness.centerOffsetX = (previousCenter.x - darknessCenter.x) / scale;
        this._darkness.centerOffsetY = (previousCenter.y - darknessCenter.y) / scale;
      }
      this._darkness.transition.animate("radius", radius);
      this._darkness.transition.animate("verticalScale", verticalScale);
      this._darkness.transition.animate("innerRatio", innerRatio);
    }
  }
  onSpeechOperation(operation) {
    let closing = operation.actionCode === CinematicOperation.CINEMATIC_OPERATION_HIDE_SPEECH;
    for (let speech of this._speechControllers)
      if (speech.matches(operation.getInt(0), operation.getInt(1))) {
        if (closing) {
          speech.close();
        } else {
          speech.replace(operation);
        }
        return;
      }
    if (!closing) {
      this._speechControllers.push(
        new CinematicSpeechController(this._desktop, this._cameraParentContainer, this._assets, operation),
      );
    }
  }
  fadeDarkness(opacity, duration = 0.2) {
    if (this._darkness != null) {
      this._darkness.transition = new Tween(this._darkness, duration, Transitions.LINEAR);
      this._darkness.transition.animate("opacity", opacity);
      this._darkness.transition.animate("centerOffsetX", 0);
      this._darkness.transition.animate("centerOffsetY", 0);
    }
  }
  get darknessCenter() {
    if (this._darkness == null || this._darkness.targetId < 0) return null;
    let roomObjectScreenLocation = this.engine.getRoomObjectScreenLocation(
      this.roomId,
      this._darkness.targetId,
      this._darkness.targetCategory,
      this.canvasId,
    );
    if (roomObjectScreenLocation != null) {
      let boundsCenter = this.getObjectBoundsCenter(this._darkness.targetId, this._darkness.targetCategory);
      if (boundsCenter != null) {
        let offsetScale = (this._darkness.verticalScale * 2 - 1) * this.signedCanvasScale;
        roomObjectScreenLocation.offset(boundsCenter.x * offsetScale, boundsCenter.y * offsetScale);
      }
      let geometryScale = this.geometry.scale * this.signedCanvasScale;
      roomObjectScreenLocation.offset(
        this._darkness.centerOffsetX * geometryScale,
        this._darkness.centerOffsetY * geometryScale,
      );
    }
    return roomObjectScreenLocation;
  }
  get darknessRadiusScale() {
    return this.geometry.scale * Math.SQRT1_2 * this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
  }
  startZoomTransition(zoomTargetScale, zoomDurationMs) {
    this._desktop.cancelAnimatedRoomZoom();
    this._zoomStartScale = this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
    this._zoomTargetScale = zoomTargetScale;
    this._zoomDurationMs = zoomDurationMs;
    this._zoomElapsedMs = 0;
    if (this._zoomDurationMs === 0) {
      this.setScale(this._zoomTargetScale);
    }
  }
  onEffectOperation(operation) {
    let effectType = operation.getInt(0);
    if (!this._isCinematicActive && CinematicEffect.requiresActiveCinematic(effectType)) return;
    let durationMs = operation.getInt(1);
    if (!(
      durationMs === 0 &&
      (effectType === CinematicEffect.POISON ||
        effectType === CinematicEffect.DIZZY ||
        effectType === CinematicEffect.LOW_HEALTH ||
        effectType === CinematicEffect.BLUR)
    )) {
      durationMs = Math.max(CinematicController.MIN_EFFECT_DURATION_MS, durationMs);
    }
    if (effectType === CinematicEffect.CLEAR) {
      this.clearEffects(durationMs);
      return;
    }
    let strength = operation.getInt(2) / 100;
    for (let effect of this._effects)
      if (effect.type === effectType) {
        if (strength > 0) {
          effect.shake = operation.getBoolean(3);
        }
        this.startEffectTransition(effect, strength, durationMs);
        return;
      }
    if (strength === 0) return;
    let cinematicEffect = new CinematicEffect();
    cinematicEffect.type = effectType;
    cinematicEffect.strength = 0;
    cinematicEffect.shake = operation.getBoolean(3);
    this.startEffectTransition(cinematicEffect, strength, durationMs);
    this._effects.push(cinematicEffect);
  }
  clearEffects(durationMs = 1e3) {
    for (let effect of this._effects) this.startEffectTransition(effect, 0, durationMs);
  }
  startEffectTransition(effect, strength, durationMs) {
    effect.strength *= effect.opacity;
    effect.opacity = 1;
    effect.duration = durationMs;
    effect.elapsedSinceRestartMs = 0;
    let fadeMs = Math.max(CinematicController.EFFECT_FADE_MS, durationMs);
    if (strength > 0) {
      fadeMs =
        effect.type === CinematicEffect.MINT_GLOW
          ? durationMs / 2
          : durationMs === 0
            ? CinematicController.EFFECT_FADE_MS
            : Math.min(CinematicController.EFFECT_FADE_MS, durationMs / 2);
    }
    effect.transition = new Tween(effect, fadeMs / 1e3, Transitions.LINEAR);
    effect.transition.animate("strength", strength);
  }
  resetCameraForRoomZoom() {
    return this.isRoomZoomAllowed
      ? (this.skipShowCamera(),
        (this._zoomDurationMs = 0),
        this._isRestoringView && this.finishRestoringView(),
        this._view != null && this.engine.setCinematicCameraOffset(this.roomId, new FlashPoint(), this.canvasId),
        true)
      : false;
  }
  onManualZoom = __name((event) => {
    if (event instanceof RoomEngineEvent && event.roomId === this.roomId) {
      this.resetCameraForRoomZoom();
    }
  }, "onManualZoom");
  onCinematicObjectRemoved = __name((event) => {
    if (event instanceof RoomEngineObjectEvent) {
      if (event.roomId === this.roomId)
        for (let speech of this._speechControllers)
          if (speech.matches(event.category, event.objectId)) {
            speech.cancel();
          }
      if (
        event.roomId === this.roomId &&
        event.objectId === this._followObjectId &&
        event.category === this._followObjectCategory
      ) {
        this._followObjectId = -1;
      }
      if (
        event.roomId === this.roomId &&
        this._darkness != null &&
        event.objectId === this._darkness.targetId &&
        event.category === this._darkness.targetCategory
      ) {
        this._darkness.targetId = -1;
      }
    }
  }, "onCinematicObjectRemoved");
  onViewportResized(containerWidth, containerHeight) {
    if (this._isCinematicActive || this._showCameraScale != null) {
      this.engine.setCinematicCameraOffset(this.roomId, new FlashPoint(), this.canvasId);
      let roomCanvasScreenOffset = this.engine.getRoomCanvasScreenOffset(this.roomId, this.canvasId);
      roomCanvasScreenOffset.x += ((1 - this.signedCanvasScale) * (containerWidth - this._containerWidth)) / 2;
      roomCanvasScreenOffset.y += ((1 - this.signedCanvasScale) * (containerHeight - this._containerHeight)) / 2;
      this.engine.setRoomCanvasScreenOffset(this.roomId, this.canvasId, roomCanvasScreenOffset);
    }
    this._containerWidth = containerWidth;
    this._containerHeight = containerHeight;
    this.update(0);
  }
  update(deltaMs) {
    if (
      this._view == null ||
      (!this._isCinematicActive &&
        this._zoomDurationMs === 0 &&
        this._letterboxProgress === 0 &&
        this._effects.length === 0 &&
        this._darkness == null &&
        this._speechControllers.length === 0 &&
        !this._view.visible)
    )
      return;
    this.engine.setCinematicCameraOffset(this.roomId, new FlashPoint(), this.canvasId);
    if (this._zoomDurationMs > 0) {
      this._zoomElapsedMs += deltaMs;
      let zoomProgress = Math.min(1, this._zoomElapsedMs / this._zoomDurationMs);
      this.setScale(
        Math.exp(
          Math.log(this._zoomStartScale) +
            (Math.log(this._zoomTargetScale) - Math.log(this._zoomStartScale)) * zoomProgress,
        ),
      );
      if (zoomProgress === 1) {
        this._zoomDurationMs = 0;
        if (this._isRestoringView) {
          this.finishRestoringView();
        }
      }
    }
    if (this._isCinematicActive && this._moveTarget != null) {
      this._moveElapsedMs += deltaMs;
      let moveProgress = this._moveDurationMs === 0 ? 1 : Math.min(1, this._moveElapsedMs / this._moveDurationMs);
      let screenPoint = this.geometry.getScreenPoint(this._moveTarget);
      if (screenPoint != null) {
        if (this._moveObjectOffset == null) {
          this._moveObjectOffset = this.getObjectBoundsCenter(this._moveOffsetObjectId, this._moveOffsetObjectCategory);
          if (this._moveObjectOffset != null) {
            this._moveObjectOffset.x /= this.geometry.scale;
            this._moveObjectOffset.y /= this.geometry.scale;
          }
        }
        if (this._moveObjectOffset != null) {
          screenPoint.offset(
            this._moveObjectOffset.x * this.geometry.scale,
            this._moveObjectOffset.y * this.geometry.scale,
          );
        }
        let easedProgress = this._moveEasing(moveProgress);
        this.setFocusPoint(
          new FlashPoint(
            this._moveStartFocus.x + (screenPoint.x - this._moveStartFocus.x) * easedProgress,
            this._moveStartFocus.y + (screenPoint.y - this._moveStartFocus.y) * easedProgress,
          ),
        );
      }
      if (moveProgress === 1) {
        this._moveTarget = null;
      }
    }
    if (this._isCinematicActive && this._followObjectId >= 0 && deltaMs > 0) {
      let roomObjectScreenLocation = this.engine.getRoomObjectScreenLocation(
        this.roomId,
        this._followObjectId,
        this._followObjectCategory,
        this.canvasId,
      );
      if (roomObjectScreenLocation != null) {
        let followOffset = this.getObjectBoundsCenter(this._followObjectId, this._followObjectCategory, true);
        if (followOffset != null) {
          roomObjectScreenLocation.offset(
            followOffset.x * this.signedCanvasScale,
            followOffset.y * this.signedCanvasScale,
          );
        }
        let flashPoint = new FlashPoint(
          this._view.width / 2 - roomObjectScreenLocation.x,
          this._view.height / 2 - roomObjectScreenLocation.y,
        );
        if (flashPoint.x !== 0 || flashPoint.y !== 0) {
          let followFactor = Math.min(
            1,
            Math.max(
              1 - Math.exp((-CinematicController.FOLLOW_SPEED_RATE * deltaMs) / 1e3),
              (CinematicController.FOLLOW_MIN_SPEED_PIXELS * deltaMs) / 1e3 / Math.hypot(flashPoint.x, flashPoint.y),
            ),
          );
          let roomCanvasScreenOffset = this.engine.getRoomCanvasScreenOffset(this.roomId, this.canvasId);
          roomCanvasScreenOffset.x += flashPoint.x * followFactor;
          roomCanvasScreenOffset.y += flashPoint.y * followFactor;
          this.engine.setRoomCanvasScreenOffset(this.roomId, this.canvasId, roomCanvasScreenOffset);
        }
      } else this._followObjectId = -1;
    }
    let flashPoint = new FlashPoint();
    if (this._shakeDurationMs > 0) {
      this._shakeElapsedMs += deltaMs;
      let shakeRemaining = Math.max(0, 1 - this._shakeElapsedMs / this._shakeDurationMs);
      let shakeAmplitude = this._shakeAmplitude * this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
      flashPoint.x += Math.sin(this._shakeElapsedMs * 0.113) * shakeAmplitude * shakeRemaining;
      flashPoint.y += Math.sin(this._shakeElapsedMs * 0.157 + 1.3) * shakeAmplitude * shakeRemaining;
      if (shakeRemaining === 0) {
        this._shakeDurationMs = 0;
      }
    }
    this.updateEffects(deltaMs, flashPoint);
    if (this._darkness != null) {
      this._darkness.transition.advanceTime(deltaMs / 1e3);
      if (this._darkness.transition.isComplete && this._darkness.opacity === 0) {
        this._darkness = null;
      }
    }
    if (this._isCinematicActive || this._isRestoringView) {
      let roomCanvasScreenOffset = this.engine.getRoomCanvasScreenOffset(this.roomId, this.canvasId);
      flashPoint.x = Math.round(roomCanvasScreenOffset.x + flashPoint.x) - roomCanvasScreenOffset.x;
      flashPoint.y = Math.round(roomCanvasScreenOffset.y + flashPoint.y) - roomCanvasScreenOffset.y;
    }
    this.engine.setCinematicCameraOffset(this.roomId, flashPoint, this.canvasId);
    this._letterboxProgress = this._isCinematicActive
      ? Math.min(1, this._letterboxProgress + deltaMs / CinematicController.LETTERBOX_FADE_MS)
      : Math.max(0, this._letterboxProgress - deltaMs / CinematicController.LETTERBOX_FADE_MS);
    this._view.render(this._letterboxProgress, this._effects, deltaMs, this._darkness);
    let barHeight = Math.round(this._view.height * 0.12 * this._letterboxProgress);
    let flashRectangle = new FlashRectangle(
      12,
      barHeight + 12,
      Math.max(1, this._view.width - 24),
      Math.max(1, this._view.height - barHeight * 2 - 24),
    );
    let occupiedRects = [];
    for (let i = this._speechControllers.length - 1; i >= 0; i--) {
      let speech = this._speechControllers[i];
      speech.update(deltaMs, flashRectangle, occupiedRects);
      if (speech.complete) {
        speech.dispose();
        this._speechControllers.splice(i, 1);
      }
    }
    if (barHeight > 0) {
      this.engine.setMouseEventsDisabledRect("cinematic.top", new FlashRectangle(0, 0, this._view.width, barHeight));
      this.engine.setMouseEventsDisabledRect(
        "cinematic.bottom",
        new FlashRectangle(0, this._view.height - barHeight, this._view.width, barHeight),
      );
    } else {
      this.engine.removeMouseEventsDisabledRect("cinematic.top");
      this.engine.removeMouseEventsDisabledRect("cinematic.bottom");
    }
  }
  updateEffects(deltaMs, offset) {
    for (let i = this._effects.length - 1; i >= 0; i--) {
      let effect = this._effects[i];
      if (!this._isCinematicActive && CinematicEffect.requiresActiveCinematic(effect.type)) {
        this._effects.splice(i, 1);
        continue;
      }
      effect.elapsed += deltaMs;
      effect.elapsedSinceRestartMs += deltaMs;
      let progress = effect.duration === 0 ? 0 : Math.min(1, effect.elapsedSinceRestartMs / effect.duration);
      let fadingOut = effect.transition.getEndValue("strength") === 0;
      effect.transition.advanceTime(deltaMs / 1e3);
      if (effect.transition.isComplete && fadingOut) {
        this._effects.splice(i, 1);
        continue;
      }
      if (!fadingOut) {
        if (effect.duration > 0 && progress >= 1) {
          this._effects.splice(i, 1);
          continue;
        }
        if (
          effect.type === CinematicEffect.RED_VIGNETTE ||
          effect.type === CinematicEffect.FLASH ||
          effect.type === CinematicEffect.SHOCK
        ) {
          let transitionMs = effect.transition.totalTime * 1e3;
          let fade = Math.max(0, (effect.elapsedSinceRestartMs - transitionMs) / (effect.duration - transitionMs));
          effect.opacity = Math.pow(1 - fade, 2);
        } else if (effect.type === CinematicEffect.MINT_GLOW) {
          effect.opacity = progress < 0.5 ? 1 : Math.sin(progress * Math.PI);
        } else {
          effect.opacity = 1;
          if (effect.duration > 0) {
            effect.opacity = Math.min(
              1,
              (effect.duration - effect.elapsedSinceRestartMs) / CinematicController.EFFECT_FADE_MS,
            );
          }
        }
      }
      let intensity = effect.opacity * effect.strength;
      if (effect.type === CinematicEffect.DIZZY) {
        let scaledIntensity = intensity * this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
        offset.x += Math.sin(effect.elapsed * 0.0018) * 36 * scaledIntensity;
        offset.y += Math.sin(effect.elapsed * 0.0024) * 18 * scaledIntensity;
      } else if (effect.type === CinematicEffect.SHOCK && effect.shake) {
        offset.x += Math.sin(effect.elapsed * 0.13) * 12 * intensity;
        offset.y += Math.sin(effect.elapsed * 0.17) * 12 * intensity;
      }
    }
  }
  getObjectBoundsCenter(objectId, category, useFigureBounds = false) {
    let roomObject = this.engine.getRoomObject(this.roomId, objectId, category);
    if (roomObject == null) return null;
    let visualization = roomObject.getVisualization();
    if (visualization == null) return null;
    let bounds =
      useFigureBounds && visualization instanceof AvatarVisualization
        ? visualization.figureBounds
        : visualization.boundingRectangle;
    return bounds == null || bounds.isEmpty()
      ? null
      : new FlashPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  }
  getFocusPoint() {
    let roomCanvasScreenOffset = this.engine.getRoomCanvasScreenOffset(this.roomId, this.canvasId);
    return new FlashPoint(
      (this._view.width / 2 - roomCanvasScreenOffset.x) / this.signedCanvasScale - this._view.width / 2,
      (this._view.height / 2 - roomCanvasScreenOffset.y) / this.signedCanvasScale - this._view.height / 2,
    );
  }
  focusOffset(focus) {
    let halfWidth = this._cameraParentContainer.width / 2;
    let halfHeight = this._cameraParentContainer.height / 2;
    let signedCanvasScale = this.signedCanvasScale;
    return new FlashPoint(
      halfWidth - (focus.x + halfWidth) * signedCanvasScale,
      halfHeight - (focus.y + halfHeight) * signedCanvasScale,
    );
  }
  setFocusPoint(focus) {
    this.engine.setRoomCanvasScreenOffset(this.roomId, this.canvasId, this.focusOffset(focus));
  }
  finishRestoringView() {
    this.restoreCanvasScale();
    this._isRestoringView = false;
    this.engine.setCinematicCameraActive(this.roomId, false);
  }
  restoreCanvasScale() {
    let geometry = this.geometry;
    if (geometry instanceof RoomGeometry) {
      geometry.scale = this._savedGeometryScale;
    }
    this.setScale(this._savedCanvasScale);
  }
  setScale(scale) {
    this.engine.setRoomCanvasScale(this.roomId, this.canvasId, scale, null, null, false, true);
  }
  updateReservedCount() {
    if (this._desktop.freeFlowChat != null) {
      this._desktop.freeFlowChat.chatFlowVisible = !this._isCinematicActive || this._isChatVisibleDuringCinematic;
      this._desktop.freeFlowChat.historyPulldownEnabled = !this._isCinematicActive;
    }
    let widget = this._desktop.getWidget(RoomWidgetEnum.ROOM_TOOLS);
    if (widget instanceof RoomToolsWidget) {
      widget.isCinematicCameraActive = this._isCinematicActive;
    }
    let chatInputWidget = this._desktop.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
    if (chatInputWidget instanceof RoomChatInputWidget) {
      chatInputWidget.refreshInputAvailability();
    }
  }
  get engine() {
    return this._desktop.roomEngine;
  }
  get roomId() {
    return this._desktop.roomSession.roomId;
  }
  get canvasId() {
    return this._desktop.getFirstCanvasId();
  }
  get geometry() {
    return this.engine.getRoomCanvasGeometry(this.roomId, this.canvasId);
  }
  get signedCanvasScale() {
    return (
      this.engine.getRoomCanvasScale(this.roomId, this.canvasId) *
      (this.engine.getRoomCanvasIsFlipped(this.roomId, this.canvasId) ? -1 : 1)
    );
  }
};
