var WindowRendererItem = class WindowRendererItem {
  static {
    __name(this, "WindowRendererItem");
  }
  static RENDER_TYPE_NULL = 0;
  static RENDER_TYPE_SKIN = 1;
  static RENDER_TYPE_FILL = 2;
  static LIVE_RESIZE_MIN_AREA = 16e4;
  static LIVE_RESIZE_SETTLE_MS = 120;
  static LIVE_RESIZE_BURST_WINDOW_MS = 180;
  static LIVE_RESIZE_BURST_COUNT = 2;
  static BUFFER_STEP_SMALL = 32;
  static BUFFER_STEP_MEDIUM = 64;
  static BUFFER_STEP_LARGE = 128;
  static POINT_ZERO = new FlashPoint();
  static _debugRects = false;
  static _liveResizeSettleTimer = null;
  static _liveResizeItems = new Set();
  static _liveResizeRootWindows = new Set();
  static MATRIX = new FlashMatrix();
  static COLOR_TRANSFORM = new ColorTransform();
  _buffer = null;
  _skinContainer;
  _disposed = false;
  _refresh = false;
  _lastRenderedState = 4294967295;
  _actualState = 0;
  _liveResizeActive = false;
  _liveResizeSettling = false;
  _resizeBurstCount = 0;
  _lastResizeWidth = 0;
  _lastResizeHeight = 0;
  _lastResizeTime = 0;
  _liveResizeSuspendedUntil = 0;
  _ownContextBaseDrawn = false;
  _cascadePending = false;
  static get debug() {
    return this._debugRects;
  }
  static set debug(e) {
    this._debugRects = e;
  }
  get disposed() {
    return this._disposed;
  }
  get buffer() {
    return this._buffer;
  }
  constructor(e) {
    this._skinContainer = e;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._skinContainer = null;
      this.resetLiveResizeState();
      this._ownContextBaseDrawn = false;
      if (this._buffer != null) {
        this._buffer.dispose();
        this._buffer = null;
      }
    }
  }
  purge() {}
  render(e, t, r, a, s) {
    let d = this._skinContainer?.getSkinRendererByTypeAndStyle(e.type, e.style) ?? null;
    let c = e.background ? WindowRendererItem.RENDER_TYPE_FILL : WindowRendererItem.RENDER_TYPE_NULL;
    if (d != null && d.isStateDrawable(this._actualState)) {
      c = WindowRendererItem.RENDER_TYPE_SKIN;
    }
    let f = Math.max(e.renderingWidth, 1);
    let l = Math.max(e.renderingHeight, 1);
    let b = new FlashRectangle(0, 0, f, l);
    let _ = true;
    let u = String(e.name ?? e._name ?? e.constructor?.name ?? "unknown");
    let p = __name((R) => `${R}:${u}`, "withNameSuffix");
    let m = !e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
    let v = m && this._cascadePending;
    let w = !m;
    let I = e.getGraphicContext(false);
    let C = I instanceof GraphicContext ? I : null;
    let E = false;
    if (I != null) {
      if (I instanceof GraphicContext) {
        this.updateLiveResizeState(e, I, f, l);
        I.liveResizeActive = this._liveResizeActive;
      }
      if (!I.visible) {
        I.visible = true;
      }
      let R = e.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING);
      let k = measureResizeProfile(
        "WindowRendererItem.render.setDrawRegion",
        () =>
          I.setDrawRegion(
            e.renderingRectangle,
            !e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT),
            R ? a : null,
          ),
        "byPhaseWindow",
        p("WindowRendererItem.render.setDrawRegion"),
      );
      if (k != null) {
        s = k;
        this._refresh = true;
        C?.invalidateDropShadow();
      } else if (m) {
        let S = I.fetchDrawBuffer();
        if (S instanceof BitmapData) {
          s = S;
        }
      }
      E = I instanceof GraphicContext && I.liveResizeApproximation;
    }
    if (E && m) {
      recordResizeProfileSample(
        "WindowRendererItem.render.liveResizeApproximation",
        0,
        "byPhaseWindow",
        p("WindowRendererItem.render.liveResizeApproximation"),
      );
      I.blend = e.blend;
      this._lastRenderedState = this._actualState;
      return s;
    }
    if (
      (c === WindowRendererItem.RENDER_TYPE_SKIN || (w && c !== WindowRendererItem.RENDER_TYPE_NULL)) &&
      (this._buffer == null || this._buffer.width < f || this._buffer.height < l)
    ) {
      measureResizeProfile(
        "WindowRendererItem.render.allocateBuffer",
        () => {
          let R = this.roundBufferSize(f);
          let k = this.roundBufferSize(l);
          this._buffer?.dispose();
          this._buffer = new TrackedBitmapData(this, R, k, true, e.color);
          this._refresh = true;
          _ = false;
          recordResizeProfileSample(
            "WindowRendererItem.render.allocateBuffer.bytes",
            R * k * 4,
            "byAllocationOwner",
            u,
          );
        },
        "byPhaseWindow",
        p("WindowRendererItem.render.allocateBuffer"),
      );
    }
    if (c === WindowRendererItem.RENDER_TYPE_NULL) {
      if (m && s != null) {
        this._refresh = false;
        s.fillRect(r, 0);
        C?.invalidateDropShadow();
        if (this.shouldCaptureOwnContextBase(e)) {
          this.captureOwnContextBase(s, b, p);
        }
        this._ownContextBaseDrawn = true;
      }
      this._lastRenderedState = this._actualState;
      return s;
    }
    if (s == null || (w && this._buffer == null)) {
      this._lastRenderedState = this._actualState;
      return s;
    }
    if (m && v && !this._refresh && this._ownContextBaseDrawn && this._buffer != null) {
      s.lock();
      this.restoreOwnContextBase(s, t, r, p);
      s.unlock();
    }
    if (c === WindowRendererItem.RENDER_TYPE_SKIN && d != null) {
      if ((s.lock(), m)) {
        if (this._refresh) {
          s.fillRect(r, 0);
          this._refresh = false;
          if (_) {
            this._buffer?.fillRect(b, e.color);
          }
          measureResizeProfile(
            "WindowRendererItem.render.skinDraw",
            () => {
              d.draw(e, this._buffer, b, this._actualState, false);
            },
            "byPhaseWindow",
            p("WindowRendererItem.render.skinDraw"),
          );
        }
        measureResizeProfile(
          "WindowRendererItem.render.finalCopyPixels",
          () => {
            s?.copyPixels(this._buffer, r, t, null, null, true);
          },
          "byPhaseWindow",
          p("WindowRendererItem.render.finalCopyPixels"),
        );
        C?.invalidateDropShadow();
        if (this.shouldCaptureOwnContextBase(e)) {
          this.captureOwnContextBase(s, b, p);
        }
        if (I != null) {
          I.blend = e.blend;
        }
      } else {
        if (this._refresh) {
          this._refresh = false;
          if (_) {
            this._buffer?.fillRect(b, e.color);
          }
          measureResizeProfile(
            "WindowRendererItem.render.skinDraw",
            () => {
              d.draw(e, this._buffer, b, this._actualState, false);
            },
            "byPhaseWindow",
            p("WindowRendererItem.render.skinDraw"),
          );
        }
        let R = BlendMode.NORMAL;
        if (e.tags != null)
          for (let k of e.tags)
            if (k.indexOf("BLEND_") === 0) {
              R = k.substring(6).toLowerCase();
            }
        if ((e.blend < 1 || R !== BlendMode.NORMAL) && !m) {
          WindowRendererItem.MATRIX.tx = t.x - r.x;
          WindowRendererItem.MATRIX.ty = t.y - r.y;
          WindowRendererItem.COLOR_TRANSFORM.redMultiplier = 1;
          WindowRendererItem.COLOR_TRANSFORM.greenMultiplier = 1;
          WindowRendererItem.COLOR_TRANSFORM.blueMultiplier = 1;
          WindowRendererItem.COLOR_TRANSFORM.alphaMultiplier = e.blend;
          WindowRendererItem.COLOR_TRANSFORM.redOffset = 0;
          WindowRendererItem.COLOR_TRANSFORM.greenOffset = 0;
          WindowRendererItem.COLOR_TRANSFORM.blueOffset = 0;
          WindowRendererItem.COLOR_TRANSFORM.alphaOffset = 0;
          r.offset(WindowRendererItem.MATRIX.tx, WindowRendererItem.MATRIX.ty);
          measureResizeProfile(
            "WindowRendererItem.render.finalBlendDraw",
            () => {
              s?.draw(this._buffer, WindowRendererItem.MATRIX, WindowRendererItem.COLOR_TRANSFORM, R, r, false);
            },
            "byPhaseWindow",
            p("WindowRendererItem.render.finalBlendDraw"),
          );
          r.offset(-WindowRendererItem.MATRIX.tx, -WindowRendererItem.MATRIX.ty);
        } else {
          measureResizeProfile(
            "WindowRendererItem.render.finalCopyPixels",
            () => {
              s?.copyPixels(this._buffer, r, t, null, null, true);
            },
            "byPhaseWindow",
            p("WindowRendererItem.render.finalCopyPixels"),
          );
        }
      }
    } else if (c === WindowRendererItem.RENDER_TYPE_FILL) {
      s.lock();
      if (m) {
        measureResizeProfile(
          "WindowRendererItem.render.finalFillRect",
          () => {
            s?.fillRect(new FlashRectangle(t.x, t.y, r.width, r.height), e.color);
          },
          "byPhaseWindow",
          p("WindowRendererItem.render.finalFillRect"),
        );
        if (this._refresh) {
          this._refresh = false;
          C?.invalidateDropShadow();
          if (this.shouldCaptureOwnContextBase(e)) {
            this.captureOwnContextBase(s, b, p);
          }
        }
        if (I != null) {
          I.blend = e.blend;
        }
      } else {
        this._buffer?.fillRect(b, e.color);
        measureResizeProfile(
          "WindowRendererItem.render.finalCopyPixels",
          () => {
            s?.copyPixels(this._buffer, r, t, null, null, true);
          },
          "byPhaseWindow",
          p("WindowRendererItem.render.finalCopyPixels"),
        );
      }
    }
    if (WindowRendererItem.debug) {
      this.drawRect(
        s,
        new FlashRectangle(t.x, t.y, r.width, r.height),
        4278190080 | Math.floor(Math.random() * 16777215),
      );
    }
    s.unlock();
    this._lastRenderedState = this._actualState;
    if (m) {
      this._ownContextBaseDrawn = true;
    }
    return s;
  }
  testForStateChange(e) {
    return this._skinContainer?.getTheActualState(e.type, e.style, e.state) !== this._lastRenderedState;
  }
  needsRedraw(e) {
    return this._refresh || this.testForStateChange(e);
  }
  invalidate(e, t) {
    let r = false;
    switch (t) {
      case WindowRedrawFlag.REDRAW:
        this.resetLiveResizeState();
        this._ownContextBaseDrawn = false;
        this._cascadePending = false;
        this._refresh = true;
        r = true;
        break;
      case WindowRedrawFlag.RESIZE:
        this._cascadePending = false;
        this._refresh = true;
        this.suspendLiveResize();
        r = true;
        break;
      case WindowRedrawFlag.RELOCATE:
        if (e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) r = true;
        else {
          let a = e.getGraphicContext(true);
          a.setDrawRegion(e.renderingRectangle, false, null);
          if (!a.visible) {
            r = true;
          }
        }
        break;
      case WindowRedrawFlag.STATE:
        this.resetLiveResizeState();
        this._ownContextBaseDrawn = false;
        this._cascadePending = false;
        this._actualState = this._skinContainer?.getTheActualState(e.type, e.style, e.state) ?? 0;
        if (this._actualState !== this._lastRenderedState) {
          this._refresh = true;
          r = true;
        }
        break;
      case WindowRedrawFlag.BLEND:
        if (e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
          this._refresh = true;
          r = true;
        } else {
          let a = e.getGraphicContext(true);
          a.blend = e.blend;
        }
        break;
      case WindowRedrawFlag.CASCADE:
        this._cascadePending = true;
        r = true;
        break;
    }
    return r;
  }
  clearCascadePending() {
    this._cascadePending = false;
  }
  invalidateOwnContextBase(e) {
    if (!e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      this.resetLiveResizeState();
      this._cascadePending = false;
      this._ownContextBaseDrawn = false;
      this._refresh = true;
    }
  }
  restoreOwnContextBase(e, t, r, a) {
    let s = this._buffer;
    if (s != null) {
      measureResizeProfile(
        "WindowRendererItem.render.restoreOwnGcBase",
        () => {
          e.copyPixels(s, r, t, null, null, false);
        },
        "byPhaseWindow",
        a("WindowRendererItem.render.restoreOwnGcBase"),
      );
    }
  }
  captureOwnContextBase(e, t, r) {
    let a = Math.max(1, Math.ceil(t.width));
    let s = Math.max(1, Math.ceil(t.height));
    if (this._buffer == null || this._buffer.width < a || this._buffer.height < s) {
      let o = this.roundBufferSize(a);
      let d = this.roundBufferSize(s);
      this._buffer?.dispose();
      this._buffer = new TrackedBitmapData(this, o, d, true, 0);
    }
    measureResizeProfile(
      "WindowRendererItem.render.captureOwnGcBase",
      () => {
        this._buffer?.copyPixels(e, t, WindowRendererItem.POINT_ZERO, null, null, false);
      },
      "byPhaseWindow",
      r("WindowRendererItem.render.captureOwnGcBase"),
    );
  }
  shouldCaptureOwnContextBase(e) {
    return false;
  }
  hasDescendantWithOwnContext(e) {
    let r = e.children ?? null;
    if (r == null || r.length === 0) return false;
    for (let a of r)
      if (
        a.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) ||
        a.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING) ||
        this.hasDescendantWithOwnContext(a)
      )
        return true;
    return false;
  }
  updateLiveResizeState(e, t, r, a) {
    if (e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      this.resetLiveResizeState();
      return;
    }
    if (r * a < WindowRendererItem.LIVE_RESIZE_MIN_AREA) {
      this.resetLiveResizeState();
      return;
    }
    if (this.isLiveResizeSuspended()) {
      this.resetLiveResizeState();
      return;
    }
    if (!(t instanceof GraphicContext)) {
      this.resetLiveResizeState();
      return;
    }
    if (!this._ownContextBaseDrawn) {
      this.resetLiveResizeState();
      return;
    }
    let s = t.fetchDrawBuffer();
    if (!(s instanceof BitmapData)) {
      this.resetLiveResizeState();
      return;
    }
    if (this._liveResizeSettling)
      if (s.width === r && s.height === a) {
        this._liveResizeSettling = false;
        this.resetResizeBurst(r, a);
      } else return;
    if (s.width === r && s.height === a) {
      this.resetResizeBurst(r, a);
      return;
    }
    if (this.registerResizeBurst(r, a)) {
      this._liveResizeActive = true;
      WindowRendererItem._liveResizeItems.add(this);
      WindowRendererItem._liveResizeRootWindows.add(this.getTopLevelWindowOf(e));
      WindowRendererItem.scheduleLiveResizeSettle();
    }
  }
  resetLiveResizeState() {
    this._liveResizeActive = false;
    this._liveResizeSettling = false;
    this._resizeBurstCount = 0;
    WindowRendererItem._liveResizeItems.delete(this);
    WindowRendererItem.cancelLiveResizeSettleIfIdle();
  }
  getTopLevelWindowOf(e) {
    let t = e.context?.getDesktopWindow() ?? null;
    let r = e;
    for (; r.parent != null && r.parent !== t;) r = r.parent;
    return r;
  }
  static scheduleLiveResizeSettle() {
    if (WindowRendererItem._liveResizeSettleTimer != null) {
      globalThis.clearTimeout(WindowRendererItem._liveResizeSettleTimer);
    }
    WindowRendererItem._liveResizeSettleTimer = globalThis.setTimeout(() => {
      WindowRendererItem._liveResizeSettleTimer = null;
      let e = Array.from(WindowRendererItem._liveResizeRootWindows);
      WindowRendererItem._liveResizeRootWindows.clear();
      for (let t of WindowRendererItem._liveResizeItems) {
        t._liveResizeActive = false;
        t._liveResizeSettling = true;
      }
      WindowRendererItem._liveResizeItems.clear();
      for (let t of e)
        if (!t.disposed) {
          t.context?.invalidate(t, null, WindowRedrawFlag.REDRAW);
        }
    }, WindowRendererItem.LIVE_RESIZE_SETTLE_MS);
  }
  static cancelLiveResizeSettleIfIdle() {
    if (!(WindowRendererItem._liveResizeItems.size > 0)) {
      WindowRendererItem._liveResizeRootWindows.clear();
      if (WindowRendererItem._liveResizeSettleTimer != null) {
        globalThis.clearTimeout(WindowRendererItem._liveResizeSettleTimer);
        WindowRendererItem._liveResizeSettleTimer = null;
      }
    }
  }
  suspendLiveResize() {
    this.resetLiveResizeState();
    this._liveResizeSuspendedUntil =
      this.getCurrentTime() + WindowRendererItem.LIVE_RESIZE_SETTLE_MS + WindowRendererItem.LIVE_RESIZE_BURST_WINDOW_MS;
  }
  isLiveResizeSuspended() {
    return this.getCurrentTime() < this._liveResizeSuspendedUntil;
  }
  registerResizeBurst(e, t) {
    let r = this.getCurrentTime();
    if (e !== this._lastResizeWidth || t !== this._lastResizeHeight) {
      if (r - this._lastResizeTime <= WindowRendererItem.LIVE_RESIZE_BURST_WINDOW_MS) {
        this._resizeBurstCount += 1;
      } else {
        this._resizeBurstCount = 1;
      }
      this._lastResizeWidth = e;
      this._lastResizeHeight = t;
      this._lastResizeTime = r;
    }
    return this._resizeBurstCount >= WindowRendererItem.LIVE_RESIZE_BURST_COUNT;
  }
  resetResizeBurst(e, t) {
    this._resizeBurstCount = 0;
    this._lastResizeWidth = e;
    this._lastResizeHeight = t;
    this._lastResizeTime = this.getCurrentTime();
  }
  getCurrentTime() {
    return globalThis.performance?.now?.() ?? Date.now();
  }
  drawRect(e, t, r) {
    for (let a = t.left; a < t.right; a++) {
      e.setPixel32(a, t.top, r);
      e.setPixel32(a, t.bottom - 1, r);
    }
    for (let a = t.top; a < t.bottom; a++) {
      e.setPixel32(t.left, a, r);
      e.setPixel32(t.right - 1, a, r);
    }
  }
  roundBufferSize(e) {
    let t = Math.max(1, Math.ceil(e));
    let r =
      t <= 256
        ? WindowRendererItem.BUFFER_STEP_SMALL
        : t <= 1024
          ? WindowRendererItem.BUFFER_STEP_MEDIUM
          : WindowRendererItem.BUFFER_STEP_LARGE;
    return Math.ceil(t / r) * r;
  }
};
