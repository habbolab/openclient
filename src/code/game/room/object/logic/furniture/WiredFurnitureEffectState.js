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
  setTransparency(e, t, r, a, s, o) {
    e |= 0;
    r |= 0;
    s |= 0;
    if (this._hasTransparency && this._transparencyTransitionActive) {
      this.updateTransparency(s, o);
    }
    this._hasTransparency = true;
    this._targetTransparency = WiredFurnitureEffectState.clampPercentage(e);
    this._allowClickThrough = !!t;
    this._transparencyEasingMode = r;
    o.setObject(
      RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY_DATA,
      new WiredFurnitureTransparencyData(
        this._targetTransparency,
        this._allowClickThrough,
        this._transparencyEasingMode,
      ),
    );
    if (a || r === FurniTransparencyEasingMode.INSTANT || this._currentTransparency === this._targetTransparency) {
      this._currentTransparency = this._targetTransparency;
      this._transparencyTransitionActive = false;
    } else {
      this._startTransparency = this._currentTransparency;
      this._transparencyChangeTime = s;
      this._transparencyTransitionActive = true;
    }
    this.publishTransparency(o);
    this.publishClickThrough(o);
  }
  setHighlight(e, t, r, a, s, o, d, c) {
    e |= 0;
    t |= 0;
    r |= 0;
    a |= 0;
    s |= 0;
    d |= 0;
    if (this._hasHighlight) {
      if (this._highlightTransitionActive) {
        this.updateHighlightStrength(d, c);
      } else {
        this._currentHighlightStrength = this.calculateHighlightStrength(d);
      }
    }
    if (!this._hasHighlight || !o) {
      this._highlightAnimationStartTime = d;
    }
    this._hasHighlight = true;
    this._highlightType = e;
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
    c.setObject(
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
    this.publishHighlightType(c);
    this.publishHighlightColor(c);
    this.publishHighlightStrength(this.calculateHighlightStrength(d), c);
  }
  update(e, t) {
    e |= 0;
    if (this._hasTransparency && this._transparencyTransitionActive) {
      this.updateTransparency(e, t);
    }
    if (this._hasHighlight) {
      if (this._highlightTransitionActive) {
        this.updateHighlightStrength(e, t);
      } else {
        if (this._targetHighlightStrength > 0 && this._highlightAnimationMode !== FurniHighlightAnimationMode.STEADY) {
          this.publishHighlightStrength(this.calculateHighlightStrength(e), t);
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
  updateTransparency(e, t) {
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
    this.publishTransparency(t);
  }
  updateHighlightStrength(e, t) {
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
    this.publishHighlightStrength(this._currentHighlightStrength, t);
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
  publishTransparency(e) {
    if (this._publishedTransparency !== this._currentTransparency) {
      this._publishedTransparency = this._currentTransparency;
      e.setNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY, this._currentTransparency);
    }
  }
  publishClickThrough(e) {
    let t = this._allowClickThrough ? 1 : 0;
    if (this._publishedClickThrough !== t) {
      this._publishedClickThrough = t;
      e.setNumber(RoomObjectVariableEnum.FURNITURE_WIRED_CLICK_THROUGH, t);
    }
  }
  publishHighlightType(e) {
    if (this._publishedHighlightType !== this._highlightType) {
      this._publishedHighlightType = this._highlightType;
      e.setNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_TYPE, this._highlightType);
    }
  }
  publishHighlightStrength(e, t) {
    if (this._publishedHighlightStrength !== e) {
      this._publishedHighlightStrength = e;
      t.setNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_STRENGTH, e);
    }
  }
  publishHighlightColor(e) {
    if (this._publishedHighlightColor !== this._highlightColor) {
      this._publishedHighlightColor = this._highlightColor;
      e.setNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_COLOR, this._highlightColor);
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
