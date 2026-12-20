var CinematicController = class CinematicController {
  static {
    __name(this, "CinematicController");
  }
  static _r85d41f7c5cb307 = 350;
  static _r15290ff75e28ed = 200;
  static _r9b4a26ba136efc = 1e3;
  static _rc592a3ccf95915 = 6;
  static _rbfaf6e924249aa = 60;
  _disposed = false;
  _desktop;
  _assets;
  _view = null;
  _r3013800ebc9e4f = null;
  _raebe424b253804 = null;
  _red18e06172e31a = 0;
  _r4d400aef9787cc = 0;
  _messageEvents;
  _purchasePending = [];
  _effects = [];
  _re59073ce91bb5b = null;
  _r5fbe704d1b0478 = [];
  _r71cded217e5ed8 = false;
  _r3afb096f5dd8e3 = false;
  _rc30f36f9af8908 = false;
  _rff95f26d534bb4 = false;
  _r9f97e311b88214 = false;
  _r5e8616628218fd = false;
  _r5a061c5a19393b = 0;
  _r960ae0a03f961a = 0;
  _rc8c3ce37426370 = 0;
  _r07f44386336ef2 = new FlashPoint();
  _moveTarget = null;
  _reb44bd73e2e59b = 0;
  _r233a5bd8eacbcc = 0;
  _refdf3d29979356 = null;
  _r72b5aa8251d318 = 0;
  _rfd154de74cd4b3 = 0;
  _r9b3acf91d61343 = Transitions.getTransition(Transitions.LINEAR);
  _r6ac7361c2fc600 = -1;
  _rae4e3dd02b9abb = 0;
  _ra07b5f8e530242 = 0;
  _r58cd6f0314f276 = 0;
  _r0e1f558123b178 = 0;
  _r3d0246a921758a = 0;
  _r8eac5e02bf72f8 = false;
  _rab03bc42f055ef = 0;
  _r90fa7fefa032ef = 0;
  _r0878c10e958f5a = 0;
  constructor(desktop, assets) {
    this._desktop = desktop;
    this._assets = assets;
    this._messageEvents = [
      new WiredCinematicOperationsMessageEvent((event) => {
        if (event instanceof WiredCinematicOperationsMessageEvent) {
          this._r640a3e63d6a456(event);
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
  get _r1aca1df93842e3() {
    return this._r71cded217e5ed8 && !this._r3afb096f5dd8e3;
  }
  get _r29f4509ffe27a1() {
    return !this._r71cded217e5ed8 || this._rff95f26d534bb4;
  }
  get _reca338e55535df() {
    return (
      this._r71cded217e5ed8 &&
      (this._r9f97e311b88214 || (this._r5e8616628218fd && !this._desktop.roomSession.playTestMode))
    );
  }
  skip() {
    if (this._reca338e55535df) {
      this._desktop.connection?.send(new WiredCinematicSkipMessageComposer());
    }
  }
  _re8f0257aaca573(bitmapData, matrix) {
    bitmapData.fillRect(bitmapData.rect, this._desktop.roomBackgroundColor);
    return this.engine.snapshotRoomCanvasToBitmap(this.roomId, this.canvasId, bitmapData, matrix, false);
  }
  _rd8402a042181f5(bitmapData, center) {
    if (this._re59073ce91bb5b == null) return false;
    let map = new Map();
    let roomObject;
    if (this._re59073ce91bb5b.shape === CinematicDarknessState._r97e93b5c1e0626) {
      roomObject = this.engine.getRoomObject(
        this.roomId,
        this._re59073ce91bb5b.targetId,
        this._re59073ce91bb5b.targetCategory,
      );
      if (roomObject != null) {
        map.set(roomObject, 1);
      }
    } else {
      let radiusX = this._re59073ce91bb5b.radius * this._r34acfea44ef7c5;
      let radiusY = radiusX * this._re59073ce91bb5b.verticalScale;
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
            let falloff = this._re59073ce91bb5b._rdec3ecf2f01292(
              Math.sqrt(normalizedX * normalizedX + normalizedY * normalizedY),
            );
            if (falloff > 0) {
              map.set(roomObject, falloff);
            }
          }
        }
      }
    }
    return this.engine._re436a9f3b2abab(this.roomId, this.canvasId, bitmapData, map);
  }
  onWiredPermissions(event) {
    this._r5e8616628218fd = event.getParser().canModify;
  }
  initializeView(r3013800ebc9e4f, raebe424b253804) {
    this._r3013800ebc9e4f = r3013800ebc9e4f;
    this._raebe424b253804 = raebe424b253804;
    this._red18e06172e31a = r3013800ebc9e4f.width;
    this._r4d400aef9787cc = r3013800ebc9e4f.height;
    this.engine.events?.addEventListener?.(RoomEngineObjectEvent.REMOVED, this._rf9f8b0b9fc5ca3);
    this.engine.events?.addEventListener?.(RoomEngineEvent._re358aef6c51284, this._rad117057120d8c);
    for (let operation of this._purchasePending) this._r666d70629ed566(operation);
    this._purchasePending.length = 0;
  }
  dispose() {
    if (!this._disposed) {
      for (let messageEvent of this._messageEvents) this._desktop.connection?.removeMessageEvent(messageEvent);
      if (this.engine != null) {
        this.engine.events?.removeEventListener?.(RoomEngineEvent._re358aef6c51284, this._rad117057120d8c);
        this.engine.events?.removeEventListener?.(RoomEngineObjectEvent.REMOVED, this._rf9f8b0b9fc5ca3);
        this.engine._rcc45fc0daf7b74(this.roomId, new FlashPoint(), this.canvasId);
        if ((this._r71cded217e5ed8 || this._r8eac5e02bf72f8) && this._view != null) {
          this._rcd6b727ee351a1();
        }
        this.engine._r107a03737f1130(this.roomId, false);
        this.engine.removeMouseEventsDisabledRect("cinematic.top");
        this.engine.removeMouseEventsDisabledRect("cinematic.bottom");
      }
      this._r71cded217e5ed8 = false;
      this.updateReservedCount();
      for (let speech of this._r5fbe704d1b0478) speech.dispose();
      this._r5fbe704d1b0478.length = 0;
      if (this._view != null) {
        this._view.dispose();
        this._view = null;
      }
      this._messageEvents.length = 0;
      this._purchasePending.length = 0;
      this._effects.length = 0;
      this._re59073ce91bb5b = null;
      this._disposed = true;
      this._r3013800ebc9e4f = null;
      this._raebe424b253804 = null;
    }
  }
  _r640a3e63d6a456(event) {
    let parser = event.getParser();
    if (parser != null && parser.roomId === this.roomId)
      for (let operation of parser.operations)
        if (this._r3013800ebc9e4f == null) {
          this._purchasePending.push(operation);
        } else {
          this._r666d70629ed566(operation);
        }
  }
  _r666d70629ed566(operation) {
    if (!(
      !this._r71cded217e5ed8 &&
      operation.actionCode !== CinematicOperation._r14bd52e01f604d &&
      operation.actionCode !== CinematicOperation.STOP &&
      operation.actionCode !== CinematicOperation.FX &&
      operation.actionCode !== CinematicOperation._r0616d1e3f7fa63
    )) {
      switch (
        (this._view == null &&
          (this._view = new CinematicCameraView(
            this,
            this._r3013800ebc9e4f,
            this._raebe424b253804,
            this._desktop.layoutManager.getChatContainer(),
            this._assets,
            this._desktop.windowManager,
          )),
        this.engine._rcc45fc0daf7b74(this.roomId, new FlashPoint(), this.canvasId),
        operation.actionCode)
      ) {
        case CinematicOperation._r14bd52e01f604d:
          if (!this._r71cded217e5ed8 && !this._r8eac5e02bf72f8) {
            this._r5a061c5a19393b = this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
            this._r960ae0a03f961a = this.geometry.scale;
          }
          this._r71cded217e5ed8 = true;
          this._r8eac5e02bf72f8 = false;
          this._rc30f36f9af8908 = operation.getBoolean(7);
          this._r3afb096f5dd8e3 = this._rc30f36f9af8908 && operation.getBoolean(1);
          this._rff95f26d534bb4 = operation.getBoolean(2);
          this._r9f97e311b88214 = operation.getBoolean(6);
          this.engine._r107a03737f1130(
            this.roomId,
            true,
            operation.getBoolean(0),
            this._rff95f26d534bb4,
            operation.getBoolean(8),
            operation.getBoolean(9),
          );
          this._r2ab067af3f8091(operation.getInt(3) / 100, operation.getInt(4));
          this.updateReservedCount();
          break;
        case CinematicOperation.STOP:
          for (let speech of this._r5fbe704d1b0478) speech.close();
          if (operation.getBoolean(1)) {
            this._r6df07e0e9f01e9();
            if (this._re59073ce91bb5b != null) {
              this._rbfa471cf404606(0);
            }
          }
          if (!this._r71cded217e5ed8) break;
          this._r71cded217e5ed8 = false;
          this._moveTarget = null;
          this._r6ac7361c2fc600 = -1;
          this._rab03bc42f055ef = 0;
          this._r8eac5e02bf72f8 = true;
          this.engine._r107a03737f1130(this.roomId, true, true, true, true, true);
          this._r2ab067af3f8091(
            (this._r5a061c5a19393b * this._r960ae0a03f961a) / this.geometry.scale,
            operation.getInt(0),
          );
          if (this._r0e1f558123b178 === 0) {
            this._r22b29300e3e2a3();
          }
          this.updateReservedCount();
          break;
        case CinematicOperation._r89239025ad1aef:
          if (!this._r71cded217e5ed8) break;
          this._rab03bc42f055ef = operation.getInt(0);
          this._r90fa7fefa032ef = 0;
          this._r0878c10e958f5a = operation.getInt(1);
          break;
        case CinematicOperation.MOVE:
          if (!this._r71cded217e5ed8) break;
          this._r6ac7361c2fc600 = -1;
          this._r07f44386336ef2 = this._re61e27670ae297();
          this._moveTarget = new Vector3d(
            operation.getInt(2) / 1e3,
            operation.getInt(3) / 1e3,
            operation.getInt(4) / 1e3,
          );
          this._r233a5bd8eacbcc = operation.getInt(5);
          this._reb44bd73e2e59b = operation.getInt(6);
          this._refdf3d29979356 = null;
          this._r72b5aa8251d318 = Math.max(100, operation.getInt(0));
          this._rfd154de74cd4b3 = 0;
          let transitions = [
            Transitions.LINEAR,
            Transitions.LINEAR,
            Transitions.EASE_IN,
            Transitions.EASE_OUT,
            Transitions.EASE_IN_OUT,
          ];
          this._r9b3acf91d61343 = Transitions.getTransition(transitions[operation.getInt(1)]);
          break;
        case CinematicOperation._rf747ba81aa6797:
          if (!this._r71cded217e5ed8) break;
          this._moveTarget = null;
          this._rae4e3dd02b9abb = operation.getInt(0);
          this._r6ac7361c2fc600 = operation.getInt(1);
          break;
        case CinematicOperation.ZOOM:
          if (!this._r71cded217e5ed8) break;
          this._r2ab067af3f8091(operation.getInt(1) / 100, operation.getInt(0));
          break;
        case CinematicOperation.FX:
          this._rdb17aa4b85090a(operation);
          break;
        case CinematicOperation._r0616d1e3f7fa63:
          this._r7f6294bf2b2ff9(operation);
          break;
        case CinematicOperation._r09ec78b0dfbc01:
        case CinematicOperation._r2c0dba6b999425:
          this._r9a244614145847(operation);
          break;
      }
      this.update(0);
    }
  }
  _r7f6294bf2b2ff9(operation) {
    let active = operation.getInt(0) === CinematicDarknessState._rf4f87f75da2c37;
    if (this._re59073ce91bb5b == null) {
      if (!active) return;
      this._re59073ce91bb5b = new CinematicDarknessState();
    }
    let duration = operation.getInt(5) === CinematicDarknessState._r21bfad0274c8cc ? 1 : 0.2;
    this._rbfa471cf404606(active ? operation.getInt(1) / 100 : 0, duration);
    if (active) {
      let previousCenter = this._re59073ce91bb5b.opacity > 0 ? this._r006c886d4a2903 : null;
      this._re59073ce91bb5b.targetCategory = operation.getInt(6);
      this._re59073ce91bb5b.targetId = operation.getInt(7);
      this._re59073ce91bb5b.shape = operation.getInt(3);
      this._re59073ce91bb5b.centerOffsetX = this._re59073ce91bb5b.centerOffsetY = 0;
      let radius = operation.getInt(2);
      let verticalScale =
        this._re59073ce91bb5b.shape === CinematicDarknessState._r841c54f18e4ced ||
        this._re59073ce91bb5b._r6f5e4627092fc3
          ? 0.5
          : 1;
      let innerRatioCode = operation.getInt(4);
      let innerRatio =
        innerRatioCode === CinematicDarknessState._r6b53457dc05710
          ? 224
          : innerRatioCode === CinematicDarknessState._rafb1efb8276ad9
            ? 64
            : 0;
      if (this._re59073ce91bb5b.opacity === 0) {
        this._re59073ce91bb5b.radius = radius;
        this._re59073ce91bb5b.verticalScale = verticalScale;
        this._re59073ce91bb5b.innerRatio = innerRatio;
      }
      let r006c886d4a2903 = this._r006c886d4a2903;
      if (previousCenter != null && r006c886d4a2903 != null) {
        let scale = this.geometry.scale * this._r3739e2a3fdae6b;
        this._re59073ce91bb5b.centerOffsetX = (previousCenter.x - r006c886d4a2903.x) / scale;
        this._re59073ce91bb5b.centerOffsetY = (previousCenter.y - r006c886d4a2903.y) / scale;
      }
      this._re59073ce91bb5b.transition.animate("radius", radius);
      this._re59073ce91bb5b.transition.animate("verticalScale", verticalScale);
      this._re59073ce91bb5b.transition.animate("innerRatio", innerRatio);
    }
  }
  _r9a244614145847(operation) {
    let closing = operation.actionCode === CinematicOperation._r2c0dba6b999425;
    for (let speech of this._r5fbe704d1b0478)
      if (speech.matches(operation.getInt(0), operation.getInt(1))) {
        if (closing) {
          speech.close();
        } else {
          speech.replace(operation);
        }
        return;
      }
    if (!closing) {
      this._r5fbe704d1b0478.push(
        new CinematicSpeechController(this._desktop, this._r3013800ebc9e4f, this._assets, operation),
      );
    }
  }
  _rbfa471cf404606(opacity, duration = 0.2) {
    if (this._re59073ce91bb5b != null) {
      this._re59073ce91bb5b.transition = new Tween(this._re59073ce91bb5b, duration, Transitions.LINEAR);
      this._re59073ce91bb5b.transition.animate("opacity", opacity);
      this._re59073ce91bb5b.transition.animate("centerOffsetX", 0);
      this._re59073ce91bb5b.transition.animate("centerOffsetY", 0);
    }
  }
  get _r006c886d4a2903() {
    if (this._re59073ce91bb5b == null || this._re59073ce91bb5b.targetId < 0) return null;
    let roomObjectScreenLocation = this.engine.getRoomObjectScreenLocation(
      this.roomId,
      this._re59073ce91bb5b.targetId,
      this._re59073ce91bb5b.targetCategory,
      this.canvasId,
    );
    if (roomObjectScreenLocation != null) {
      let boundsCenter = this._raf3ba81c4870e9(this._re59073ce91bb5b.targetId, this._re59073ce91bb5b.targetCategory);
      if (boundsCenter != null) {
        let offsetScale = (this._re59073ce91bb5b.verticalScale * 2 - 1) * this._r3739e2a3fdae6b;
        roomObjectScreenLocation.offset(boundsCenter.x * offsetScale, boundsCenter.y * offsetScale);
      }
      let geometryScale = this.geometry.scale * this._r3739e2a3fdae6b;
      roomObjectScreenLocation.offset(
        this._re59073ce91bb5b.centerOffsetX * geometryScale,
        this._re59073ce91bb5b.centerOffsetY * geometryScale,
      );
    }
    return roomObjectScreenLocation;
  }
  get _r34acfea44ef7c5() {
    return this.geometry.scale * Math.SQRT1_2 * this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
  }
  _r2ab067af3f8091(r58cd6f0314f276, r0e1f558123b178) {
    this._desktop._r6b58537781fc26();
    this._ra07b5f8e530242 = this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
    this._r58cd6f0314f276 = r58cd6f0314f276;
    this._r0e1f558123b178 = r0e1f558123b178;
    this._r3d0246a921758a = 0;
    if (this._r0e1f558123b178 === 0) {
      this.setScale(this._r58cd6f0314f276);
    }
  }
  _rdb17aa4b85090a(operation) {
    let effectType = operation.getInt(0);
    if (!this._r71cded217e5ed8 && CinematicEffect._r3b5879cf083e71(effectType)) return;
    let durationMs = operation.getInt(1);
    if (!(
      durationMs === 0 &&
      (effectType === CinematicEffect._r5037ab8b57ec61 ||
        effectType === CinematicEffect._r961a17e22452af ||
        effectType === CinematicEffect._r81f2708c40da0c ||
        effectType === CinematicEffect._rda4de93581fcd8)
    )) {
      durationMs = Math.max(CinematicController._r9b4a26ba136efc, durationMs);
    }
    if (effectType === CinematicEffect.CLEAR) {
      this._r6df07e0e9f01e9(durationMs);
      return;
    }
    let strength = operation.getInt(2) / 100;
    for (let effect of this._effects)
      if (effect.type === effectType) {
        if (strength > 0) {
          effect.shake = operation.getBoolean(3);
        }
        this._r2af11b64dad921(effect, strength, durationMs);
        return;
      }
    if (strength === 0) return;
    let cinematicEffect = new CinematicEffect();
    cinematicEffect.type = effectType;
    cinematicEffect.strength = 0;
    cinematicEffect.shake = operation.getBoolean(3);
    this._r2af11b64dad921(cinematicEffect, strength, durationMs);
    this._effects.push(cinematicEffect);
  }
  _r6df07e0e9f01e9(durationMs = 1e3) {
    for (let effect of this._effects) this._r2af11b64dad921(effect, 0, durationMs);
  }
  _r2af11b64dad921(effect, strength, durationMs) {
    effect.strength *= effect.opacity;
    effect.opacity = 1;
    effect.duration = durationMs;
    effect._r237ed42c1a2288 = 0;
    let fadeMs = Math.max(CinematicController._r15290ff75e28ed, durationMs);
    if (strength > 0) {
      fadeMs =
        effect.type === CinematicEffect._r94c38b025278c7
          ? durationMs / 2
          : durationMs === 0
            ? CinematicController._r15290ff75e28ed
            : Math.min(CinematicController._r15290ff75e28ed, durationMs / 2);
    }
    effect.transition = new Tween(effect, fadeMs / 1e3, Transitions.LINEAR);
    effect.transition.animate("strength", strength);
  }
  _r7a39dd66504df3() {
    return this._r29f4509ffe27a1
      ? ((this._r0e1f558123b178 = 0),
        this._r8eac5e02bf72f8 && this._r22b29300e3e2a3(),
        this._view != null && this.engine._rcc45fc0daf7b74(this.roomId, new FlashPoint(), this.canvasId),
        true)
      : false;
  }
  _rad117057120d8c = __name((event) => {
    if (event instanceof RoomEngineEvent && event.roomId === this.roomId) {
      this._r7a39dd66504df3();
    }
  }, "_rad117057120d8c");
  _rf9f8b0b9fc5ca3 = __name((event) => {
    if (event instanceof RoomEngineObjectEvent) {
      if (event.roomId === this.roomId)
        for (let speech of this._r5fbe704d1b0478)
          if (speech.matches(event.category, event.objectId)) {
            speech.cancel();
          }
      if (
        event.roomId === this.roomId &&
        event.objectId === this._r6ac7361c2fc600 &&
        event.category === this._rae4e3dd02b9abb
      ) {
        this._r6ac7361c2fc600 = -1;
      }
      if (
        event.roomId === this.roomId &&
        this._re59073ce91bb5b != null &&
        event.objectId === this._re59073ce91bb5b.targetId &&
        event.category === this._re59073ce91bb5b.targetCategory
      ) {
        this._re59073ce91bb5b.targetId = -1;
      }
    }
  }, "_rf9f8b0b9fc5ca3");
  _r31068163e7e044(red18e06172e31a, r4d400aef9787cc) {
    if (this._r71cded217e5ed8) {
      this.engine._rcc45fc0daf7b74(this.roomId, new FlashPoint(), this.canvasId);
      let roomCanvasScreenOffset = this.engine.getRoomCanvasScreenOffset(this.roomId, this.canvasId);
      roomCanvasScreenOffset.x += ((1 - this._r3739e2a3fdae6b) * (red18e06172e31a - this._red18e06172e31a)) / 2;
      roomCanvasScreenOffset.y += ((1 - this._r3739e2a3fdae6b) * (r4d400aef9787cc - this._r4d400aef9787cc)) / 2;
      this.engine.setRoomCanvasScreenOffset(this.roomId, this.canvasId, roomCanvasScreenOffset);
    }
    this._red18e06172e31a = red18e06172e31a;
    this._r4d400aef9787cc = r4d400aef9787cc;
    this.update(0);
  }
  update(deltaMs) {
    if (
      this._view == null ||
      (!this._r71cded217e5ed8 &&
        this._r0e1f558123b178 === 0 &&
        this._rc8c3ce37426370 === 0 &&
        this._effects.length === 0 &&
        this._re59073ce91bb5b == null &&
        this._r5fbe704d1b0478.length === 0 &&
        !this._view.visible)
    )
      return;
    this.engine._rcc45fc0daf7b74(this.roomId, new FlashPoint(), this.canvasId);
    if (this._r0e1f558123b178 > 0) {
      this._r3d0246a921758a += deltaMs;
      let zoomProgress = Math.min(1, this._r3d0246a921758a / this._r0e1f558123b178);
      this.setScale(
        Math.exp(
          Math.log(this._ra07b5f8e530242) +
            (Math.log(this._r58cd6f0314f276) - Math.log(this._ra07b5f8e530242)) * zoomProgress,
        ),
      );
      if (zoomProgress === 1) {
        this._r0e1f558123b178 = 0;
        if (this._r8eac5e02bf72f8) {
          this._r22b29300e3e2a3();
        }
      }
    }
    if (this._r71cded217e5ed8 && this._moveTarget != null) {
      this._rfd154de74cd4b3 += deltaMs;
      let moveProgress = this._r72b5aa8251d318 === 0 ? 1 : Math.min(1, this._rfd154de74cd4b3 / this._r72b5aa8251d318);
      let screenPoint = this.geometry.getScreenPoint(this._moveTarget);
      if (screenPoint != null) {
        if (this._refdf3d29979356 == null) {
          this._refdf3d29979356 = this._raf3ba81c4870e9(this._reb44bd73e2e59b, this._r233a5bd8eacbcc);
          if (this._refdf3d29979356 != null) {
            this._refdf3d29979356.x /= this.geometry.scale;
            this._refdf3d29979356.y /= this.geometry.scale;
          }
        }
        if (this._refdf3d29979356 != null) {
          screenPoint.offset(
            this._refdf3d29979356.x * this.geometry.scale,
            this._refdf3d29979356.y * this.geometry.scale,
          );
        }
        let easedProgress = this._r9b3acf91d61343(moveProgress);
        this._rf2347a347fb053(
          new FlashPoint(
            this._r07f44386336ef2.x + (screenPoint.x - this._r07f44386336ef2.x) * easedProgress,
            this._r07f44386336ef2.y + (screenPoint.y - this._r07f44386336ef2.y) * easedProgress,
          ),
        );
      }
      if (moveProgress === 1) {
        this._moveTarget = null;
      }
    }
    if (this._r71cded217e5ed8 && this._r6ac7361c2fc600 >= 0 && deltaMs > 0) {
      let roomObjectScreenLocation = this.engine.getRoomObjectScreenLocation(
        this.roomId,
        this._r6ac7361c2fc600,
        this._rae4e3dd02b9abb,
        this.canvasId,
      );
      if (roomObjectScreenLocation != null) {
        let followOffset = this._raf3ba81c4870e9(this._r6ac7361c2fc600, this._rae4e3dd02b9abb, true);
        if (followOffset != null) {
          roomObjectScreenLocation.offset(
            followOffset.x * this._r3739e2a3fdae6b,
            followOffset.y * this._r3739e2a3fdae6b,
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
              1 - Math.exp((-CinematicController._rc592a3ccf95915 * deltaMs) / 1e3),
              (CinematicController._rbfaf6e924249aa * deltaMs) / 1e3 / Math.hypot(flashPoint.x, flashPoint.y),
            ),
          );
          let roomCanvasScreenOffset = this.engine.getRoomCanvasScreenOffset(this.roomId, this.canvasId);
          roomCanvasScreenOffset.x += flashPoint.x * followFactor;
          roomCanvasScreenOffset.y += flashPoint.y * followFactor;
          this.engine.setRoomCanvasScreenOffset(this.roomId, this.canvasId, roomCanvasScreenOffset);
        }
      } else this._r6ac7361c2fc600 = -1;
    }
    let flashPoint = new FlashPoint();
    if (this._rab03bc42f055ef > 0) {
      this._r90fa7fefa032ef += deltaMs;
      let shakeRemaining = Math.max(0, 1 - this._r90fa7fefa032ef / this._rab03bc42f055ef);
      let shakeAmplitude = this._r0878c10e958f5a * this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
      flashPoint.x += Math.sin(this._r90fa7fefa032ef * 0.113) * shakeAmplitude * shakeRemaining;
      flashPoint.y += Math.sin(this._r90fa7fefa032ef * 0.157 + 1.3) * shakeAmplitude * shakeRemaining;
      if (shakeRemaining === 0) {
        this._rab03bc42f055ef = 0;
      }
    }
    this._r0e79dc48821067(deltaMs, flashPoint);
    if (this._re59073ce91bb5b != null) {
      this._re59073ce91bb5b.transition.advanceTime(deltaMs / 1e3);
      if (this._re59073ce91bb5b.transition.isComplete && this._re59073ce91bb5b.opacity === 0) {
        this._re59073ce91bb5b = null;
      }
    }
    if (this._r71cded217e5ed8 || this._r8eac5e02bf72f8) {
      let roomCanvasScreenOffset = this.engine.getRoomCanvasScreenOffset(this.roomId, this.canvasId);
      flashPoint.x = Math.round(roomCanvasScreenOffset.x + flashPoint.x) - roomCanvasScreenOffset.x;
      flashPoint.y = Math.round(roomCanvasScreenOffset.y + flashPoint.y) - roomCanvasScreenOffset.y;
    }
    this.engine._rcc45fc0daf7b74(this.roomId, flashPoint, this.canvasId);
    this._rc8c3ce37426370 = this._r71cded217e5ed8
      ? Math.min(1, this._rc8c3ce37426370 + deltaMs / CinematicController._r85d41f7c5cb307)
      : Math.max(0, this._rc8c3ce37426370 - deltaMs / CinematicController._r85d41f7c5cb307);
    this._view.render(this._rc8c3ce37426370, this._effects, deltaMs, this._re59073ce91bb5b);
    let barHeight = Math.round(this._view.height * 0.12 * this._rc8c3ce37426370);
    let flashRectangle = new FlashRectangle(
      12,
      barHeight + 12,
      Math.max(1, this._view.width - 24),
      Math.max(1, this._view.height - barHeight * 2 - 24),
    );
    let occupiedRects = [];
    for (let i = this._r5fbe704d1b0478.length - 1; i >= 0; i--) {
      let speech = this._r5fbe704d1b0478[i];
      speech.update(deltaMs, flashRectangle, occupiedRects);
      if (speech.complete) {
        speech.dispose();
        this._r5fbe704d1b0478.splice(i, 1);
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
  _r0e79dc48821067(deltaMs, offset) {
    for (let i = this._effects.length - 1; i >= 0; i--) {
      let effect = this._effects[i];
      if (!this._r71cded217e5ed8 && CinematicEffect._r3b5879cf083e71(effect.type)) {
        this._effects.splice(i, 1);
        continue;
      }
      effect.elapsed += deltaMs;
      effect._r237ed42c1a2288 += deltaMs;
      let progress = effect.duration === 0 ? 0 : Math.min(1, effect._r237ed42c1a2288 / effect.duration);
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
          effect.type === CinematicEffect._r8222b4fb2b1bee ||
          effect.type === CinematicEffect.FLASH ||
          effect.type === CinematicEffect._rd822018db52fe0
        ) {
          let transitionMs = effect.transition.totalTime * 1e3;
          let fade = Math.max(0, (effect._r237ed42c1a2288 - transitionMs) / (effect.duration - transitionMs));
          effect.opacity = Math.pow(1 - fade, 2);
        } else if (effect.type === CinematicEffect._r94c38b025278c7) {
          effect.opacity = progress < 0.5 ? 1 : Math.sin(progress * Math.PI);
        } else {
          effect.opacity = 1;
          if (effect.duration > 0) {
            effect.opacity = Math.min(
              1,
              (effect.duration - effect._r237ed42c1a2288) / CinematicController._r15290ff75e28ed,
            );
          }
        }
      }
      let intensity = effect.opacity * effect.strength;
      if (effect.type === CinematicEffect._r961a17e22452af) {
        let scaledIntensity = intensity * this.engine.getRoomCanvasScale(this.roomId, this.canvasId);
        offset.x += Math.sin(effect.elapsed * 0.0018) * 36 * scaledIntensity;
        offset.y += Math.sin(effect.elapsed * 0.0024) * 18 * scaledIntensity;
      } else if (effect.type === CinematicEffect._rd822018db52fe0 && effect.shake) {
        offset.x += Math.sin(effect.elapsed * 0.13) * 12 * intensity;
        offset.y += Math.sin(effect.elapsed * 0.17) * 12 * intensity;
      }
    }
  }
  _raf3ba81c4870e9(objectId, category, useFigureBounds = false) {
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
  _re61e27670ae297() {
    let roomCanvasScreenOffset = this.engine.getRoomCanvasScreenOffset(this.roomId, this.canvasId);
    return new FlashPoint(
      (this._view.width / 2 - roomCanvasScreenOffset.x) / this._r3739e2a3fdae6b - this._view.width / 2,
      (this._view.height / 2 - roomCanvasScreenOffset.y) / this._r3739e2a3fdae6b - this._view.height / 2,
    );
  }
  _rf2347a347fb053(focus) {
    this.engine.setRoomCanvasScreenOffset(
      this.roomId,
      this.canvasId,
      new FlashPoint(
        this._view.width / 2 - (focus.x + this._view.width / 2) * this._r3739e2a3fdae6b,
        this._view.height / 2 - (focus.y + this._view.height / 2) * this._r3739e2a3fdae6b,
      ),
    );
  }
  _r22b29300e3e2a3() {
    this._rcd6b727ee351a1();
    this._r8eac5e02bf72f8 = false;
    this.engine._r107a03737f1130(this.roomId, false);
  }
  _rcd6b727ee351a1() {
    let geometry = this.geometry;
    if (geometry instanceof RoomGeometry) {
      geometry.scale = this._r960ae0a03f961a;
    }
    this.setScale(this._r5a061c5a19393b);
  }
  setScale(scale) {
    this.engine.setRoomCanvasScale(this.roomId, this.canvasId, scale, null, null, false, true);
  }
  updateReservedCount() {
    if (this._desktop.freeFlowChat != null) {
      this._desktop.freeFlowChat._ra51b2bee6cd62b = !this._r71cded217e5ed8 || this._rc30f36f9af8908;
      this._desktop.freeFlowChat._r6576904ef9d719 = !this._r71cded217e5ed8;
    }
    let widget = this._desktop.getWidget(RoomWidgetEnum.ROOM_TOOLS);
    if (widget instanceof RoomToolsWidget) {
      widget._rcd3705bdcee63e = this._r71cded217e5ed8;
    }
    let chatInputWidget = this._desktop.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
    if (chatInputWidget instanceof RoomChatInputWidget) {
      chatInputWidget._rb1dc90fce93111();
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
  get _r3739e2a3fdae6b() {
    return (
      this.engine.getRoomCanvasScale(this.roomId, this.canvasId) *
      (this.engine.getRoomCanvasIsFlipped(this.roomId, this.canvasId) ? -1 : 1)
    );
  }
};
