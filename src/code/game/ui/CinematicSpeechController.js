var CinematicSpeechController = class CinematicSpeechController {
  constructor(desktop, container, assets, operation) {
    this._desktop = desktop;
    this._category = operation.getInt(0);
    this._objectId = operation.getInt(1);
    this._r0f93318da18fb3 =
      "cinematic.speech." + desktop.roomSession.roomId + "." + this._category + "." + this._objectId;
    this._view = CinematicSpeechView.obtain(container, assets, desktop.windowManager);
    this._operation = operation;
    this.begin(operation);
  }
  static {
    __name(this, "CinematicSpeechController");
  }
  static _rb0aab4df952a86 = 160;
  static _rdce985e0d7ac0a = 30;
  static _ree712fe1953312 = 3e3;
  static _r3bc30efcbc06ba = 1.5;
  _view;
  _objectId;
  _category;
  _operation;
  _purchasePending = null;
  _animationTimeMs = 0;
  _rdf0453decf6eb1 = 0;
  _r0e7b04ec51806e = false;
  _complete = false;
  _rc31a25a62faff1 = null;
  _rf73e2707490621 = null;
  _r2caa87e4120084 = [];
  _r1ca7ebab28fc63 = NaN;
  _flipped = false;
  _r0f93318da18fb3;
  _r4a5f7b374dc046 = false;
  _rfeae510e62e3f9 = false;
  _disposed = false;
  matches(category, objectId) {
    return this._category === category && this._objectId === objectId;
  }
  get complete() {
    return this._complete;
  }
  replace(purchasePending) {
    this._purchasePending = purchasePending;
    this._r0e7b04ec51806e = true;
    this._view._r7482004aecf242 = false;
  }
  cancel() {
    this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer.CANCEL);
    if (this._purchasePending != null) {
      this._desktop.connection?.send(
        new WiredCinematicSpeechResultMessageComposer(
          this._desktop.roomSession.roomId,
          this._purchasePending.getInt(5),
          WiredCinematicSpeechResultMessageComposer.CANCEL,
        ),
      );
    }
    this.close();
  }
  close() {
    this._purchasePending = null;
    this._r0e7b04ec51806e = true;
    this._view._r7482004aecf242 = false;
  }
  next = __name(() => {
    if (!this._r0e7b04ec51806e && this._rfeae510e62e3f9) {
      this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer._r0182c9d98b0586);
      this.close();
    }
  }, "next");
  _r95bd88f7373c8c(resultCode) {
    if (!this._r4a5f7b374dc046) {
      this._r4a5f7b374dc046 = true;
      this._desktop.connection?.send(
        new WiredCinematicSpeechResultMessageComposer(
          this._desktop.roomSession.roomId,
          this._operation.getInt(5),
          resultCode,
        ),
      );
    }
  }
  begin(operation) {
    this._operation = operation;
    this._purchasePending = null;
    this._animationTimeMs = this._rdf0453decf6eb1 = 0;
    this._r0e7b04ec51806e = this._complete = this._r4a5f7b374dc046 = this._rfeae510e62e3f9 = false;
    this._view.setText(operation.text ?? "");
    this._view._rc31fecd32dee06(operation.getInt(4) >= 0, this.next);
    this._view._r2cc8b39753f764 = operation.getBoolean(6);
    let roomSession = this._desktop.roomSession;
    if (this._category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      let userDataByIndex = roomSession.userDataManager.getUserDataByIndex(this._objectId);
      if (userDataByIndex != null) {
        this._view._r0bc6dd91242ca9(userDataByIndex);
        return;
      }
    } else {
      let roomEngine = this._desktop.roomEngine;
      let roomObject = roomEngine.getRoomObject(roomSession.roomId, this._objectId, this._category);
      if (roomObject != null) {
        let furnitureTypeId = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
        let itemData =
          this._category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
            ? this._desktop.sessionDataManager?.getFloorItemData(furnitureTypeId)
            : this._desktop.sessionDataManager?.getWallItemData(furnitureTypeId);
        this._view._rb698bfd61f085b(
          itemData?.localizedName ?? roomObject.getType(),
          roomEngine,
          roomSession.roomId,
          this._objectId,
          this._category,
        );
        return;
      }
    }
    this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer.CANCEL);
    this._complete = true;
  }
  update(deltaMs, viewport, occupiedRects) {
    if (this._complete) return;
    if (this._r0e7b04ec51806e) {
      this._rdf0453decf6eb1 = Math.max(0, this._rdf0453decf6eb1 - deltaMs / CinematicSpeechController._rb0aab4df952a86);
      if (this._rdf0453decf6eb1 === 0) {
        if (this._purchasePending == null) {
          this._complete = true;
          return;
        }
        this.begin(this._purchasePending);
        if (this._complete) return;
      }
    } else {
      this._rdf0453decf6eb1 = Math.min(1, this._rdf0453decf6eb1 + deltaMs / CinematicSpeechController._rb0aab4df952a86);
      this._animationTimeMs += deltaMs;
    }
    this._view.measure(viewport);
    let text = this._view.text;
    let typewriter = this._operation.getBoolean(3);
    let typingDurationMs = typewriter ? text.length * CinematicSpeechController._rdce985e0d7ac0a : 0;
    let timeoutMs = this._operation.getInt(2);
    let revealStartMs = CinematicSpeechController._rb0aab4df952a86 + typingDurationMs;
    if (!this._r0e7b04ec51806e && timeoutMs > 0 && this._animationTimeMs >= revealStartMs + timeoutMs) {
      this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer.TIMEOUT);
      this.close();
    }
    let nextDelayMs = this._operation.getInt(4);
    this._rfeae510e62e3f9 =
      !this._r0e7b04ec51806e && nextDelayMs >= 0 && this._animationTimeMs >= revealStartMs + nextDelayMs;
    this._view._r7482004aecf242 = this._rfeae510e62e3f9;
    let visibleCharacters = typewriter
      ? Math.min(
          text.length,
          Math.trunc(
            Math.max(0, this._animationTimeMs - CinematicSpeechController._rb0aab4df952a86) /
              CinematicSpeechController._rdce985e0d7ac0a,
          ),
        )
      : text.length;
    if (
      visibleCharacters > 0 &&
      visibleCharacters < text.length &&
      text.charCodeAt(visibleCharacters - 1) >= 55296 &&
      text.charCodeAt(visibleCharacters - 1) <= 56319
    ) {
      visibleCharacters--;
    }
    this._view.reveal(visibleCharacters);
    let roomId = this._desktop.roomSession.roomId;
    let firstCanvasId = this._desktop.getFirstCanvasId();
    let roomEngine = this._desktop.roomEngine;
    let roomObjectScreenLocation = roomEngine.getRoomObjectScreenLocation(
      roomId,
      this._objectId,
      this._category,
      firstCanvasId,
    );
    let roomCanvasIsFlipped = roomEngine.getRoomCanvasIsFlipped(roomId, firstCanvasId);
    let roomCanvasScale = roomEngine.getRoomCanvasScale(roomId, firstCanvasId);
    let objectRect = this._rf68b254523dbb9(
      roomObjectScreenLocation,
      roomCanvasIsFlipped ? -roomCanvasScale : roomCanvasScale,
    );
    if (
      (!objectRect || !roomObjectScreenLocation) &&
      this._r0e7b04ec51806e &&
      this._rc31a25a62faff1 != null &&
      this._rf73e2707490621 != null
    ) {
      this._view.render(this._rc31a25a62faff1, this._rf73e2707490621, this._rdf0453decf6eb1);
      this._rdf9301320c65f0();
      occupiedRects.push(this._rc31a25a62faff1);
      return;
    }
    let roomCanvasGeometry = roomEngine.getRoomCanvasGeometry(roomId, firstCanvasId);
    if (
      !objectRect ||
      !roomObjectScreenLocation ||
      objectRect.isEmpty() ||
      !viewport.intersects(objectRect) ||
      !roomCanvasGeometry
    ) {
      this._view.hide();
      roomEngine.removeMouseEventsDisabledRect(this._r0f93318da18fb3);
      return;
    }
    let screenScale = roomCanvasScale * roomCanvasGeometry.scale;
    let bubbleOffsetY = this._r5950b55a25951b(
      (objectRect.top - roomObjectScreenLocation.y) / screenScale,
      roomCanvasIsFlipped,
      deltaMs,
    );
    let flashPoint = new FlashPoint(
      roomObjectScreenLocation.x,
      Math.max(viewport.top, roomObjectScreenLocation.y + bubbleOffsetY * screenScale),
    );
    let bubbleRect = this.place(flashPoint, objectRect, viewport, occupiedRects);
    this._rc31a25a62faff1 = bubbleRect;
    this._rf73e2707490621 = flashPoint;
    this._view.render(bubbleRect, flashPoint, this._rdf0453decf6eb1);
    this._rdf9301320c65f0();
    occupiedRects.push(bubbleRect);
  }
  _rdf9301320c65f0() {
    if (this._rdf0453decf6eb1 > 0) {
      this._desktop.roomEngine?.setMouseEventsDisabledRect(this._r0f93318da18fb3, this._view.bounds);
    } else {
      this._desktop.roomEngine?.removeMouseEventsDisabledRect(this._r0f93318da18fb3);
    }
  }
  _r5950b55a25951b(offsetY, flipped, deltaMs) {
    if (flipped !== this._flipped) {
      this._r2caa87e4120084.length = 0;
      this._r1ca7ebab28fc63 = NaN;
      this._flipped = flipped;
    }
    let timer = getTimer();
    for (
      ;
      this._r2caa87e4120084.length && timer - this._r2caa87e4120084[0].x >= CinematicSpeechController._ree712fe1953312;
    )
      this._r2caa87e4120084.shift();
    for (; this._r2caa87e4120084.length && this._r2caa87e4120084[this._r2caa87e4120084.length - 1].y >= offsetY;)
      this._r2caa87e4120084.pop();
    this._r2caa87e4120084.push(new FlashPoint(timer, offsetY));
    let lowestOffsetY = this._r2caa87e4120084[0].y;
    let maxRise = (CinematicSpeechController._r3bc30efcbc06ba * Math.min(deltaMs, 50)) / 1e3;
    this._r1ca7ebab28fc63 = Number.isNaN(this._r1ca7ebab28fc63)
      ? lowestOffsetY
      : Math.min(lowestOffsetY, this._r1ca7ebab28fc63 + maxRise);
    return this._r1ca7ebab28fc63;
  }
  _rf68b254523dbb9(screenLocation, scale) {
    if (!screenLocation) return null;
    let visualization = this._desktop.roomEngine
      ?.getRoomObject(this._desktop.roomSession.roomId, this._objectId, this._category)
      ?.getVisualization();
    let bounds =
      visualization instanceof AvatarVisualization ? visualization._r0de73ce13c98cb : visualization?.boundingRectangle;
    return bounds
      ? new FlashRectangle(
          screenLocation.x + (scale < 0 ? bounds.right : bounds.left) * scale,
          screenLocation.y + (scale < 0 ? bounds.bottom : bounds.top) * scale,
          bounds.width * Math.abs(scale),
          bounds.height * Math.abs(scale),
        )
      : null;
  }
  place(anchor, objectRect, viewport, occupiedRects) {
    let { width: bubbleWidth, height: bubbleHeight } = this._view;
    let candidates = [
      new FlashRectangle(anchor.x - bubbleWidth / 2, anchor.y - bubbleHeight - 10, bubbleWidth, bubbleHeight),
      new FlashRectangle(anchor.x - bubbleWidth / 2, objectRect.bottom + 10, bubbleWidth, bubbleHeight),
      new FlashRectangle(objectRect.left - bubbleWidth - 10, anchor.y - bubbleHeight - 10, bubbleWidth, bubbleHeight),
      new FlashRectangle(objectRect.right + 10, anchor.y - bubbleHeight - 10, bubbleWidth, bubbleHeight),
    ];
    let best = candidates[0];
    let bestOverlap = 1 / 0;
    for (let candidate of candidates) {
      candidate.x = Math.max(viewport.left, Math.min(viewport.right - bubbleWidth, candidate.x));
      candidate.y = Math.max(viewport.top, Math.min(viewport.bottom - bubbleHeight, candidate.y));
      let overlap = candidate.intersection(objectRect);
      let overlapArea = overlap.width * overlap.height;
      for (let otherRect of occupiedRects) {
        overlap = candidate.intersection(otherRect);
        overlapArea += overlap.width * overlap.height;
      }
      if (overlapArea < bestOverlap) {
        best = candidate;
        bestOverlap = overlapArea;
      }
      if (overlapArea === 0) break;
    }
    return best;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._desktop.roomEngine?.removeMouseEventsDisabledRect(this._r0f93318da18fb3);
      this._view.recycle();
      this._purchasePending = null;
      this._r2caa87e4120084.length = 0;
      this._rc31a25a62faff1 = this._rf73e2707490621 = null;
    }
  }
};
