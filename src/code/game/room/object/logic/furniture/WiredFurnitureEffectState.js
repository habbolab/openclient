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
  setTransparency(e, t, transparencyEasingMode, a, transparencyChangeTime, roomObjectModelController) {
    e |= 0;
    transparencyEasingMode |= 0;
    transparencyChangeTime |= 0;
    if (this._hasTransparency && this._transparencyTransitionActive) {
      this.updateTransparency(transparencyChangeTime, roomObjectModelController);
    }
    this._hasTransparency = true;
    this._targetTransparency = WiredFurnitureEffectState.clampPercentage(e);
    this._allowClickThrough = !!t;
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
      a ||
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
  setHighlight(highlightType, t, r, a, s, o, d, roomObjectModelController) {
    highlightType |= 0;
    t |= 0;
    r |= 0;
    a |= 0;
    s |= 0;
    d |= 0;
    if (this._hasHighlight) {
      if (this._highlightTransitionActive) {
        this.updateHighlightStrength(d, roomObjectModelController);
      } else {
        this._currentHighlightStrength = this.calculateHighlightStrength(d);
      }
    }
    if (!this._hasHighlight || !o) {
      this._highlightAnimationStartTime = d;
    }
    this._hasHighlight = true;
    this._highlightType = highlightType;
    this._targetHighlightStrength = WiredFurnitureEffectState.clampPercentage(t);
    this._highlightColor = r & 16777215;
    this._highlightAnimationMode = Math.max(
      FurniHighlightAnimationMode.STEADY,
      Math.min(a, FurniHighlightAnimationMode.PULSE),
    );
    this._highlightEasingMode =
      this._highlightAnimationMode === FurniHighlightAnimationMode.STEADY
        ? Math.max(FurniTransparencyEasingMode.INSTANT, Math.min(s, FurniTransparencyEasingMode.EASE_IN_OUT))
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
      this._currentHighlightStrength = this.calculateHighlightStrength(d);
      this._highlightTransitionActive = false;
    } else {
      if (
        o ||
        this._highlightEasingMode === FurniTransparencyEasingMode.INSTANT ||
        this._currentHighlightStrength === this._targetHighlightStrength
      ) {
        this._currentHighlightStrength = this._targetHighlightStrength;
        this._highlightTransitionActive = false;
      } else {
        this._startHighlightStrength = this._currentHighlightStrength;
        this._highlightChangeTime = d;
        this._highlightTransitionActive = true;
      }
    }
    this.publishHighlightType(roomObjectModelController);
    this.publishHighlightColor(roomObjectModelController);
    this.publishHighlightStrength(this.calculateHighlightStrength(d), roomObjectModelController);
  }
  update(e, roomObjectModelController) {
    e |= 0;
    if (this._hasTransparency && this._transparencyTransitionActive) {
      this.updateTransparency(e, roomObjectModelController);
    }
    if (this._hasHighlight) {
      if (this._highlightTransitionActive) {
        this.updateHighlightStrength(e, roomObjectModelController);
      } else {
        if (this._targetHighlightStrength > 0 && this._highlightAnimationMode !== FurniHighlightAnimationMode.STEADY) {
          this.publishHighlightStrength(this.calculateHighlightStrength(e), roomObjectModelController);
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
  updateTransparency(e, roomObjectModelController) {
    let r = (e - this._transparencyChangeTime) | 0;
    if (r < 0) {
      r = 0;
    }
    let a = Math.min(r / WiredFurnitureEffectState.TRANSITION_DURATION_MS, 1);
    let s = WiredFurnitureEffectState.ease(a, this._transparencyEasingMode);
    this._currentTransparency = this._startTransparency + (this._targetTransparency - this._startTransparency) * s;
    if (a >= 1) {
      this._currentTransparency = this._targetTransparency;
      this._transparencyTransitionActive = false;
    }
    this.publishTransparency(roomObjectModelController);
  }
  updateHighlightStrength(e, roomObjectModelController) {
    let r = (e - this._highlightChangeTime) | 0;
    if (r < 0) {
      r = 0;
    }
    let a = Math.min(r / WiredFurnitureEffectState.TRANSITION_DURATION_MS, 1);
    let s = WiredFurnitureEffectState.ease(a, this._highlightEasingMode);
    this._currentHighlightStrength =
      this._startHighlightStrength + (this._targetHighlightStrength - this._startHighlightStrength) * s;
    if (a >= 1) {
      this._currentHighlightStrength = this._targetHighlightStrength;
      this._highlightTransitionActive = false;
    }
    this.publishHighlightStrength(this._currentHighlightStrength, roomObjectModelController);
  }
  calculateHighlightStrength(e) {
    let t = (e - this._highlightAnimationStartTime) | 0;
    switch ((t < 0 && (t = 0), this._highlightAnimationMode)) {
      case FurniHighlightAnimationMode.PULSE: {
        let r = (t % WiredFurnitureEffectState.PULSE_PERIOD_MS) / WiredFurnitureEffectState.PULSE_PERIOD_MS;
        let a = (1 - Math.cos(r * Math.PI * 2)) / 2;
        return Math.round(this._targetHighlightStrength * a);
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
    let t = this._allowClickThrough ? 1 : 0;
    if (this._publishedClickThrough !== t) {
      this._publishedClickThrough = t;
      roomObjectModelController.setNumber(RoomObjectVariableEnum.FURNITURE_WIRED_CLICK_THROUGH, t);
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
  static ease(e, t) {
    switch (t) {
      case FurniTransparencyEasingMode.EASE_IN:
        return e * e;
      case FurniTransparencyEasingMode.EASE_OUT:
        return 1 - (1 - e) * (1 - e);
      case FurniTransparencyEasingMode.EASE_IN_OUT:
        return e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
      default:
        return e;
    }
  }
  static clampPercentage(e) {
    return Math.max(0, Math.min(e | 0, 100));
  }
};
