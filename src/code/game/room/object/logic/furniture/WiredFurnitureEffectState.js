var WiredFurnitureEffectState = class WiredFurnitureEffectState {
  static {
    __name(this, "WiredFurnitureEffectState");
  }
  static TRANSITION_DURATION_MS = 500;
  static PULSE_PERIOD_MS = 1e3;
  _hasTransparency = false;
  _currentTransparency = 0;
  _startTransparency = 0;
  _targetTransparency = 0;
  _transparencyChangeTime = 0;
  _transparencyEasingMode = FurniTransparencyEasingMode.INSTANT;
  _transparencyTransitionActive = false;
  _allowClickThrough = false;
  _hasHighlight = false;
  _highlightType = FurniHighlightType.OUTLINE;
  _currentHighlightStrength = 0;
  _startHighlightStrength = 0;
  _targetHighlightStrength = 0;
  _highlightChangeTime = 0;
  _highlightEasingMode = FurniTransparencyEasingMode.INSTANT;
  _highlightTransitionActive = false;
  _highlightColor = 16777215;
  _highlightAnimationMode = FurniHighlightAnimationMode.STEADY;
  _highlightAnimationStartTime = 0;
  _publishedTransparency = NaN;
  _publishedClickThrough = -1;
  _publishedHighlightType = -1;
  _publishedHighlightStrength = NaN;
  _publishedHighlightColor = -1;
  setTransparency(
    transparency,
    allowClickThrough,
    transparencyEasingMode,
    instant,
    transparencyChangeTime,
    roomObjectModelController,
  ) {
    transparency |= 0;
    transparencyEasingMode |= 0;
    transparencyChangeTime |= 0;
    if (this._hasTransparency && this._transparencyTransitionActive) {
      this.updateTransparency(transparencyChangeTime, roomObjectModelController);
    }
    this._hasTransparency = true;
    this._targetTransparency = WiredFurnitureEffectState.clampPercentage(transparency);
    this._allowClickThrough = !!allowClickThrough;
    this._transparencyEasingMode = transparencyEasingMode;
    roomObjectModelController.setObject(
      RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY_DATA,
      new WiredFurnitureTransparencyData(
        this._targetTransparency,
        this._allowClickThrough,
        this._transparencyEasingMode,
      ),
    );
    if (
      instant ||
      transparencyEasingMode === FurniTransparencyEasingMode.INSTANT ||
      this._currentTransparency === this._targetTransparency
    ) {
      this._currentTransparency = this._targetTransparency;
      this._transparencyTransitionActive = false;
    } else {
      this._startTransparency = this._currentTransparency;
      this._transparencyChangeTime = transparencyChangeTime;
      this._transparencyTransitionActive = true;
    }
    this.publishTransparency(roomObjectModelController);
    this.publishClickThrough(roomObjectModelController);
  }
  setHighlight(
    highlightType,
    strength,
    color,
    animationMode,
    easingMode,
    keepAnimationTime,
    changeTime,
    roomObjectModelController,
  ) {
    highlightType |= 0;
    strength |= 0;
    color |= 0;
    animationMode |= 0;
    easingMode |= 0;
    changeTime |= 0;
    if (this._hasHighlight) {
      if (this._highlightTransitionActive) {
        this.updateHighlightStrength(changeTime, roomObjectModelController);
      } else {
        this._currentHighlightStrength = this.calculateHighlightStrength(changeTime);
      }
    }
    if (!this._hasHighlight || !keepAnimationTime) {
      this._highlightAnimationStartTime = changeTime;
    }
    this._hasHighlight = true;
    this._highlightType = highlightType;
    this._targetHighlightStrength = WiredFurnitureEffectState.clampPercentage(strength);
    this._highlightColor = color & 16777215;
    this._highlightAnimationMode = Math.max(
      FurniHighlightAnimationMode.STEADY,
      Math.min(animationMode, FurniHighlightAnimationMode.PULSE),
    );
    this._highlightEasingMode =
      this._highlightAnimationMode === FurniHighlightAnimationMode.STEADY
        ? Math.max(FurniTransparencyEasingMode.INSTANT, Math.min(easingMode, FurniTransparencyEasingMode.EASE_IN_OUT))
        : FurniTransparencyEasingMode.INSTANT;
    roomObjectModelController.setObject(
      RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_DATA,
      new WiredFurnitureHighlightData(
        this._highlightType,
        this._targetHighlightStrength,
        this._highlightColor,
        this._highlightAnimationMode,
        this._highlightEasingMode,
      ),
    );
    if (this._highlightAnimationMode !== FurniHighlightAnimationMode.STEADY) {
      this._currentHighlightStrength = this.calculateHighlightStrength(changeTime);
      this._highlightTransitionActive = false;
    } else {
      if (
        keepAnimationTime ||
        this._highlightEasingMode === FurniTransparencyEasingMode.INSTANT ||
        this._currentHighlightStrength === this._targetHighlightStrength
      ) {
        this._currentHighlightStrength = this._targetHighlightStrength;
        this._highlightTransitionActive = false;
      } else {
        this._startHighlightStrength = this._currentHighlightStrength;
        this._highlightChangeTime = changeTime;
        this._highlightTransitionActive = true;
      }
    }
    this.publishHighlightType(roomObjectModelController);
    this.publishHighlightColor(roomObjectModelController);
    this.publishHighlightStrength(this.calculateHighlightStrength(changeTime), roomObjectModelController);
  }
  update(time, roomObjectModelController) {
    time |= 0;
    if (this._hasTransparency && this._transparencyTransitionActive) {
      this.updateTransparency(time, roomObjectModelController);
    }
    if (this._hasHighlight) {
      if (this._highlightTransitionActive) {
        this.updateHighlightStrength(time, roomObjectModelController);
      } else {
        if (this._targetHighlightStrength > 0 && this._highlightAnimationMode !== FurniHighlightAnimationMode.STEADY) {
          this.publishHighlightStrength(this.calculateHighlightStrength(time), roomObjectModelController);
        }
      }
    }
  }
  dispose() {
    this._hasTransparency = false;
    this._transparencyTransitionActive = false;
    this._hasHighlight = false;
    this._highlightTransitionActive = false;
  }
  updateTransparency(time, roomObjectModelController) {
    let elapsed = (time - this._transparencyChangeTime) | 0;
    if (elapsed < 0) {
      elapsed = 0;
    }
    let progress = Math.min(elapsed / WiredFurnitureEffectState.TRANSITION_DURATION_MS, 1);
    let easedProgress = WiredFurnitureEffectState.ease(progress, this._transparencyEasingMode);
    this._currentTransparency =
      this._startTransparency + (this._targetTransparency - this._startTransparency) * easedProgress;
    if (progress >= 1) {
      this._currentTransparency = this._targetTransparency;
      this._transparencyTransitionActive = false;
    }
    this.publishTransparency(roomObjectModelController);
  }
  updateHighlightStrength(time, roomObjectModelController) {
    let elapsed = (time - this._highlightChangeTime) | 0;
    if (elapsed < 0) {
      elapsed = 0;
    }
    let progress = Math.min(elapsed / WiredFurnitureEffectState.TRANSITION_DURATION_MS, 1);
    let easedProgress = WiredFurnitureEffectState.ease(progress, this._highlightEasingMode);
    this._currentHighlightStrength =
      this._startHighlightStrength + (this._targetHighlightStrength - this._startHighlightStrength) * easedProgress;
    if (progress >= 1) {
      this._currentHighlightStrength = this._targetHighlightStrength;
      this._highlightTransitionActive = false;
    }
    this.publishHighlightStrength(this._currentHighlightStrength, roomObjectModelController);
  }
  calculateHighlightStrength(time) {
    let elapsed = (time - this._highlightAnimationStartTime) | 0;
    switch ((elapsed < 0 && (elapsed = 0), this._highlightAnimationMode)) {
      case FurniHighlightAnimationMode.PULSE: {
        let phase = (elapsed % WiredFurnitureEffectState.PULSE_PERIOD_MS) / WiredFurnitureEffectState.PULSE_PERIOD_MS;
        let pulse = (1 - Math.cos(phase * Math.PI * 2)) / 2;
        return Math.round(this._targetHighlightStrength * pulse);
      }
      default:
        return this._currentHighlightStrength;
    }
  }
  publishTransparency(roomObjectModelController) {
    if (this._publishedTransparency !== this._currentTransparency) {
      this._publishedTransparency = this._currentTransparency;
      roomObjectModelController.setNumber(
        RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY,
        this._currentTransparency,
      );
    }
  }
  publishClickThrough(roomObjectModelController) {
    let clickThrough = this._allowClickThrough ? 1 : 0;
    if (this._publishedClickThrough !== clickThrough) {
      this._publishedClickThrough = clickThrough;
      roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_WIRED_CLICK_THROUGH, clickThrough);
    }
  }
  publishHighlightType(roomObjectModelController) {
    if (this._publishedHighlightType !== this._highlightType) {
      this._publishedHighlightType = this._highlightType;
      roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_TYPE, this._highlightType);
    }
  }
  publishHighlightStrength(publishedHighlightStrength, roomObjectModelController) {
    if (this._publishedHighlightStrength !== publishedHighlightStrength) {
      this._publishedHighlightStrength = publishedHighlightStrength;
      roomObjectModelController.setNumber(
        RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_STRENGTH,
        publishedHighlightStrength,
      );
    }
  }
  publishHighlightColor(roomObjectModelController) {
    if (this._publishedHighlightColor !== this._highlightColor) {
      this._publishedHighlightColor = this._highlightColor;
      roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_COLOR, this._highlightColor);
    }
  }
  static ease(progress, easingMode) {
    switch (easingMode) {
      case FurniTransparencyEasingMode.EASE_IN:
        return progress * progress;
      case FurniTransparencyEasingMode.EASE_OUT:
        return 1 - (1 - progress) * (1 - progress);
      case FurniTransparencyEasingMode.EASE_IN_OUT:
        return progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      default:
        return progress;
    }
  }
  static clampPercentage(percentage) {
    return Math.max(0, Math.min(percentage | 0, 100));
  }
};
