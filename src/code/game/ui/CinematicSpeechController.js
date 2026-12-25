var CinematicSpeechController = class CinematicSpeechController {
  constructor(desktop, container, assets, operation) {
    this._desktop = desktop;
    this._category = operation.getInt(0);
    this._objectId = operation.getInt(1);
    this._mouseDisabledRectId =
      "cinematic.speech." + desktop.roomSession.roomId + "." + this._category + "." + this._objectId;
    this._view = CinematicSpeechView.obtain(container, assets, desktop.windowManager);
    this._operation = operation;
    this.begin(operation);
  }
  static {
    __name(this, "CinematicSpeechController");
  }
  static BUBBLE_FADE_DURATION_MS = 160;
  static TYPEWRITER_MS_PER_CHARACTER = 30;
  static OFFSET_HISTORY_MS = 3e3;
  static MAX_OFFSET_RISE_PER_SECOND = 1.5;
  _view;
  _objectId;
  _category;
  _operation;
  _purchasePending = null;
  _animationTimeMs = 0;
  _bubbleOpacity = 0;
  isClosing = false;
  _complete = false;
  _bubbleRect = null;
  _anchorPoint = null;
  _offsetHistory = [];
  _smoothedOffsetY = NaN;
  _flipped = false;
  _mouseDisabledRectId;
  _isResultSent = false;
  _isNextAvailable = false;
  _disposed = false;
  matches(category, objectId) {
    return this._category === category && this._objectId === objectId;
  }
  get complete() {
    return this._complete;
  }
  replace(purchasePending) {
    this._purchasePending = purchasePending;
    this.isClosing = true;
    this._view.canAdvance = false;
  }
  cancel() {
    this._sendResult(WiredCinematicSpeechResultMessageComposer.CANCEL);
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
    this.isClosing = true;
    this._view.canAdvance = false;
  }
  next = __name(() => {
    if (!this.isClosing && this._isNextAvailable) {
      this._sendResult(WiredCinematicSpeechResultMessageComposer.SPEECH_COMPLETED);
      this.close();
    }
  }, "next");
  _sendResult(resultCode) {
    if (!this._isResultSent) {
      this._isResultSent = true;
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
    this._animationTimeMs = this._bubbleOpacity = 0;
    this.isClosing = this._complete = this._isResultSent = this._isNextAvailable = false;
    this._view.setText(operation.text ?? "");
    this._view.setAdvanceHandler(operation.getInt(4) >= 0, this.next);
    this._view.isSpeakerFlipped = operation.getBoolean(6);
    let roomSession = this._desktop.roomSession;
    if (this._category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      let userDataByIndex = roomSession.userDataManager.getUserDataByIndex(this._objectId);
      if (userDataByIndex != null) {
        this._view.showUser(userDataByIndex);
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
        this._view.showFurniture(
          itemData?.localizedName ?? roomObject.getType(),
          roomEngine,
          roomSession.roomId,
          this._objectId,
          this._category,
        );
        return;
      }
    }
    this._sendResult(WiredCinematicSpeechResultMessageComposer.CANCEL);
    this._complete = true;
  }
  update(deltaMs, viewport, occupiedRects) {
    if (this._complete) return;
    if (this.isClosing) {
      this._bubbleOpacity = Math.max(
        0,
        this._bubbleOpacity - deltaMs / CinematicSpeechController.BUBBLE_FADE_DURATION_MS,
      );
      if (this._bubbleOpacity === 0) {
        if (this._purchasePending == null) {
          this._complete = true;
          return;
        }
        this.begin(this._purchasePending);
        if (this._complete) return;
      }
    } else {
      this._bubbleOpacity = Math.min(
        1,
        this._bubbleOpacity + deltaMs / CinematicSpeechController.BUBBLE_FADE_DURATION_MS,
      );
      this._animationTimeMs += deltaMs;
    }
    this._view.measure(viewport);
    let text = this._view.text;
    let typewriter = this._operation.getBoolean(3);
    let typingDurationMs = typewriter ? text.length * CinematicSpeechController.TYPEWRITER_MS_PER_CHARACTER : 0;
    let timeoutMs = this._operation.getInt(2);
    let revealStartMs = CinematicSpeechController.BUBBLE_FADE_DURATION_MS + typingDurationMs;
    if (!this.isClosing && timeoutMs > 0 && this._animationTimeMs >= revealStartMs + timeoutMs) {
      this._sendResult(WiredCinematicSpeechResultMessageComposer.TIMEOUT);
      this.close();
    }
    let nextDelayMs = this._operation.getInt(4);
    this._isNextAvailable = !this.isClosing && nextDelayMs >= 0 && this._animationTimeMs >= revealStartMs + nextDelayMs;
    this._view.canAdvance = this._isNextAvailable;
    let visibleCharacters = typewriter
      ? Math.min(
          text.length,
          Math.trunc(
            Math.max(0, this._animationTimeMs - CinematicSpeechController.BUBBLE_FADE_DURATION_MS) /
              CinematicSpeechController.TYPEWRITER_MS_PER_CHARACTER,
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
    let objectRect = this._getObjectRect(
      roomObjectScreenLocation,
      roomCanvasIsFlipped ? -roomCanvasScale : roomCanvasScale,
    );
    if (
      (!objectRect || !roomObjectScreenLocation) &&
      this.isClosing &&
      this._bubbleRect != null &&
      this._anchorPoint != null
    ) {
      this._view.render(this._bubbleRect, this._anchorPoint, this._bubbleOpacity);
      this._updateMouseEventsDisabledRect();
      occupiedRects.push(this._bubbleRect);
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
      roomEngine.removeMouseEventsDisabledRect(this._mouseDisabledRectId);
      return;
    }
    let screenScale = roomCanvasScale * roomCanvasGeometry.scale;
    let bubbleOffsetY = this._smoothOffsetY(
      (objectRect.top - roomObjectScreenLocation.y) / screenScale,
      roomCanvasIsFlipped,
      deltaMs,
    );
    let flashPoint = new FlashPoint(
      roomObjectScreenLocation.x,
      Math.max(viewport.top, roomObjectScreenLocation.y + bubbleOffsetY * screenScale),
    );
    let bubbleRect = this.place(flashPoint, objectRect, viewport, occupiedRects);
    this._bubbleRect = bubbleRect;
    this._anchorPoint = flashPoint;
    this._view.render(bubbleRect, flashPoint, this._bubbleOpacity);
    this._updateMouseEventsDisabledRect();
    occupiedRects.push(bubbleRect);
  }
  _updateMouseEventsDisabledRect() {
    if (this._bubbleOpacity > 0) {
      this._desktop.roomEngine?.setMouseEventsDisabledRect(this._mouseDisabledRectId, this._view.bounds);
    } else {
      this._desktop.roomEngine?.removeMouseEventsDisabledRect(this._mouseDisabledRectId);
    }
  }
  _smoothOffsetY(offsetY, flipped, deltaMs) {
    if (flipped !== this._flipped) {
      this._offsetHistory.length = 0;
      this._smoothedOffsetY = NaN;
      this._flipped = flipped;
    }
    let timer = getTimer();
    for (
      ;
      this._offsetHistory.length && timer - this._offsetHistory[0].x >= CinematicSpeechController.OFFSET_HISTORY_MS;
    )
      this._offsetHistory.shift();
    for (; this._offsetHistory.length && this._offsetHistory[this._offsetHistory.length - 1].y >= offsetY;)
      this._offsetHistory.pop();
    this._offsetHistory.push(new FlashPoint(timer, offsetY));
    let lowestOffsetY = this._offsetHistory[0].y;
    let maxRise = (CinematicSpeechController.MAX_OFFSET_RISE_PER_SECOND * Math.min(deltaMs, 50)) / 1e3;
    this._smoothedOffsetY = Number.isNaN(this._smoothedOffsetY)
      ? lowestOffsetY
      : Math.min(lowestOffsetY, this._smoothedOffsetY + maxRise);
    return this._smoothedOffsetY;
  }
  _getObjectRect(screenLocation, scale) {
    if (!screenLocation) return null;
    let visualization = this._desktop.roomEngine
      ?.getRoomObject(this._desktop.roomSession.roomId, this._objectId, this._category)
      ?.getVisualization();
    let bounds =
      visualization instanceof AvatarVisualization
        ? visualization.effectAdjustedFigureBounds
        : visualization?.boundingRectangle;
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
      this._desktop.roomEngine?.removeMouseEventsDisabledRect(this._mouseDisabledRectId);
      this._view.recycle();
      this._purchasePending = null;
      this._offsetHistory.length = 0;
      this._bubbleRect = this._anchorPoint = null;
    }
  }
};
