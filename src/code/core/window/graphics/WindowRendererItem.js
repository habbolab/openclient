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
  static set debug(debugRects) {
    this._debugRects = debugRects;
  }
  get disposed() {
    return this._disposed;
  }
  get buffer() {
    return this._buffer;
  }
  constructor(skinContainer) {
    this._skinContainer = skinContainer;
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
  render(windowModel, t, r, a, bitmapData) {
    let skinRendererByTypeAndStyle =
      this._skinContainer?.getSkinRendererByTypeAndStyle(windowModel.type, windowModel.style) ?? null;
    let c = windowModel.background ? WindowRendererItem.RENDER_TYPE_FILL : WindowRendererItem.RENDER_TYPE_NULL;
    if (skinRendererByTypeAndStyle != null && skinRendererByTypeAndStyle.isStateDrawable(this._actualState)) {
      c = WindowRendererItem.RENDER_TYPE_SKIN;
    }
    let f = Math.max(windowModel.renderingWidth, 1);
    let l = Math.max(windowModel.renderingHeight, 1);
    let flashRectangle = new FlashRectangle(0, 0, f, l);
    let _ = true;
    let u = String(windowModel.name ?? windowModel._name ?? windowModel.constructor?.name ?? "unknown");
    let p = __name((T) => `${T}:${u}`, "withNameSuffix");
    let m = !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
    let v = m && this._cascadePending;
    let w = !m;
    let graphicContext = windowModel.getGraphicContext(false);
    let C = graphicContext instanceof GraphicContext ? graphicContext : null;
    let W = false;
    if (graphicContext != null) {
      if (graphicContext instanceof GraphicContext) {
        this.updateLiveResizeState(windowModel, graphicContext, f, l);
        graphicContext.liveResizeActive = this._liveResizeActive;
      }
      if (!graphicContext.visible) {
        graphicContext.visible = true;
      }
      let T = windowModel.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING);
      let k = measureResizeProfile(
        "WindowRendererItem.render.setDrawRegion",
        () =>
          graphicContext.setDrawRegion(
            windowModel.renderingRectangle,
            !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT),
            T ? a : null,
          ),
        "byPhaseWindow",
        p("WindowRendererItem.render.setDrawRegion"),
      );
      if (k != null) {
        bitmapData = k;
        this._refresh = true;
        C?.invalidateDropShadow();
      } else if (m) {
        let drawBuffer = graphicContext.fetchDrawBuffer();
        if (drawBuffer instanceof BitmapData) {
          bitmapData = drawBuffer;
        }
      }
      W = graphicContext instanceof GraphicContext && graphicContext.liveResizeApproximation;
    }
    if (W && m) {
      recordResizeProfileSample(
        "WindowRendererItem.render.liveResizeApproximation",
        0,
        "byPhaseWindow",
        p("WindowRendererItem.render.liveResizeApproximation"),
      );
      graphicContext.blend = windowModel.blend;
      this._lastRenderedState = this._actualState;
      return bitmapData;
    }
    if (
      (c === WindowRendererItem.RENDER_TYPE_SKIN || (w && c !== WindowRendererItem.RENDER_TYPE_NULL)) &&
      (this._buffer == null || this._buffer.width < f || this._buffer.height < l)
    ) {
      measureResizeProfile(
        "WindowRendererItem.render.allocateBuffer",
        () => {
          let T = this.roundBufferSize(f);
          let k = this.roundBufferSize(l);
          this._buffer?.dispose();
          this._buffer = new TrackedBitmapData(this, T, k, true, windowModel.color);
          this._refresh = true;
          _ = false;
          recordResizeProfileSample(
            "WindowRendererItem.render.allocateBuffer.bytes",
            T * k * 4,
            "byAllocationOwner",
            u,
          );
        },
        "byPhaseWindow",
        p("WindowRendererItem.render.allocateBuffer"),
      );
    }
    if (c === WindowRendererItem.RENDER_TYPE_NULL) {
      if (m && bitmapData != null) {
        this._refresh = false;
        bitmapData.fillRect(r, 0);
        C?.invalidateDropShadow();
        if (this.shouldCaptureOwnContextBase(windowModel)) {
          this.captureOwnContextBase(bitmapData, flashRectangle, p);
        }
        this._ownContextBaseDrawn = true;
      }
      this._lastRenderedState = this._actualState;
      return bitmapData;
    }
    if (bitmapData == null || (w && this._buffer == null)) {
      this._lastRenderedState = this._actualState;
      return bitmapData;
    }
    if (m && v && !this._refresh && this._ownContextBaseDrawn && this._buffer != null) {
      bitmapData.lock();
      this.restoreOwnContextBase(bitmapData, t, r, p);
      bitmapData.unlock();
    }
    if (c === WindowRendererItem.RENDER_TYPE_SKIN && skinRendererByTypeAndStyle != null) {
      if ((bitmapData.lock(), m)) {
        if (this._refresh) {
          bitmapData.fillRect(r, 0);
          this._refresh = false;
          if (_) {
            this._buffer?.fillRect(flashRectangle, windowModel.color);
          }
          measureResizeProfile(
            "WindowRendererItem.render.skinDraw",
            () => {
              skinRendererByTypeAndStyle.draw(windowModel, this._buffer, flashRectangle, this._actualState, false);
            },
            "byPhaseWindow",
            p("WindowRendererItem.render.skinDraw"),
          );
        }
        measureResizeProfile(
          "WindowRendererItem.render.finalCopyPixels",
          () => {
            bitmapData?.copyPixels(this._buffer, r, t, null, null, true);
          },
          "byPhaseWindow",
          p("WindowRendererItem.render.finalCopyPixels"),
        );
        C?.invalidateDropShadow();
        if (this.shouldCaptureOwnContextBase(windowModel)) {
          this.captureOwnContextBase(bitmapData, flashRectangle, p);
        }
        if (graphicContext != null) {
          graphicContext.blend = windowModel.blend;
        }
      } else {
        if (this._refresh) {
          this._refresh = false;
          if (_) {
            this._buffer?.fillRect(flashRectangle, windowModel.color);
          }
          measureResizeProfile(
            "WindowRendererItem.render.skinDraw",
            () => {
              skinRendererByTypeAndStyle.draw(windowModel, this._buffer, flashRectangle, this._actualState, false);
            },
            "byPhaseWindow",
            p("WindowRendererItem.render.skinDraw"),
          );
        }
        let T = BlendMode.NORMAL;
        if (windowModel.tags != null)
          for (let k of windowModel.tags)
            if (k.indexOf("BLEND_") === 0) {
              T = k.substring(6).toLowerCase();
            }
        if ((windowModel.blend < 1 || T !== BlendMode.NORMAL) && !m) {
          WindowRendererItem.MATRIX.tx = t.x - r.x;
          WindowRendererItem.MATRIX.ty = t.y - r.y;
          WindowRendererItem.COLOR_TRANSFORM.redMultiplier = 1;
          WindowRendererItem.COLOR_TRANSFORM.greenMultiplier = 1;
          WindowRendererItem.COLOR_TRANSFORM.blueMultiplier = 1;
          WindowRendererItem.COLOR_TRANSFORM.alphaMultiplier = windowModel.blend;
          WindowRendererItem.COLOR_TRANSFORM.redOffset = 0;
          WindowRendererItem.COLOR_TRANSFORM.greenOffset = 0;
          WindowRendererItem.COLOR_TRANSFORM.blueOffset = 0;
          WindowRendererItem.COLOR_TRANSFORM.alphaOffset = 0;
          r.offset(WindowRendererItem.MATRIX.tx, WindowRendererItem.MATRIX.ty);
          measureResizeProfile(
            "WindowRendererItem.render.finalBlendDraw",
            () => {
              bitmapData?.draw(
                this._buffer,
                WindowRendererItem.MATRIX,
                WindowRendererItem.COLOR_TRANSFORM,
                T,
                r,
                false,
              );
            },
            "byPhaseWindow",
            p("WindowRendererItem.render.finalBlendDraw"),
          );
          r.offset(-WindowRendererItem.MATRIX.tx, -WindowRendererItem.MATRIX.ty);
        } else {
          measureResizeProfile(
            "WindowRendererItem.render.finalCopyPixels",
            () => {
              bitmapData?.copyPixels(this._buffer, r, t, null, null, true);
            },
            "byPhaseWindow",
            p("WindowRendererItem.render.finalCopyPixels"),
          );
        }
      }
    } else if (c === WindowRendererItem.RENDER_TYPE_FILL) {
      bitmapData.lock();
      if (m) {
        measureResizeProfile(
          "WindowRendererItem.render.finalFillRect",
          () => {
            bitmapData?.fillRect(new FlashRectangle(t.x, t.y, r.width, r.height), windowModel.color);
          },
          "byPhaseWindow",
          p("WindowRendererItem.render.finalFillRect"),
        );
        if (this._refresh) {
          this._refresh = false;
          C?.invalidateDropShadow();
          if (this.shouldCaptureOwnContextBase(windowModel)) {
            this.captureOwnContextBase(bitmapData, flashRectangle, p);
          }
        }
        if (graphicContext != null) {
          graphicContext.blend = windowModel.blend;
        }
      } else {
        this._buffer?.fillRect(flashRectangle, windowModel.color);
        measureResizeProfile(
          "WindowRendererItem.render.finalCopyPixels",
          () => {
            bitmapData?.copyPixels(this._buffer, r, t, null, null, true);
          },
          "byPhaseWindow",
          p("WindowRendererItem.render.finalCopyPixels"),
        );
      }
    }
    if (WindowRendererItem.debug) {
      this.drawRect(
        bitmapData,
        new FlashRectangle(t.x, t.y, r.width, r.height),
        4278190080 | Math.floor(Math.random() * 16777215),
      );
    }
    bitmapData.unlock();
    this._lastRenderedState = this._actualState;
    if (m) {
      this._ownContextBaseDrawn = true;
    }
    return bitmapData;
  }
  testForStateChange(windowModel) {
    return (
      this._skinContainer?.getTheActualState(windowModel.type, windowModel.style, windowModel.state) !==
      this._lastRenderedState
    );
  }
  needsRedraw(windowModel) {
    return this._refresh || this.testForStateChange(windowModel);
  }
  invalidate(windowModel, t) {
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
        if (windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) r = true;
        else {
          let graphicContext = windowModel.getGraphicContext(true);
          graphicContext.setDrawRegion(windowModel.renderingRectangle, false, null);
          if (!graphicContext.visible) {
            r = true;
          }
        }
        break;
      case WindowRedrawFlag.STATE:
        this.resetLiveResizeState();
        this._ownContextBaseDrawn = false;
        this._cascadePending = false;
        this._actualState =
          this._skinContainer?.getTheActualState(windowModel.type, windowModel.style, windowModel.state) ?? 0;
        if (this._actualState !== this._lastRenderedState) {
          this._refresh = true;
          r = true;
        }
        break;
      case WindowRedrawFlag.BLEND:
        if (windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
          this._refresh = true;
          r = true;
        } else {
          let graphicContext = windowModel.getGraphicContext(true);
          graphicContext.blend = windowModel.blend;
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
    let buffer = this._buffer;
    if (buffer != null) {
      measureResizeProfile(
        "WindowRendererItem.render.restoreOwnGcBase",
        () => {
          e.copyPixels(buffer, r, t, null, null, false);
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
    let children = e.children ?? null;
    if (children == null || children.length === 0) return false;
    for (let a of children)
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
    let drawBuffer = t.fetchDrawBuffer();
    if (!(drawBuffer instanceof BitmapData)) {
      this.resetLiveResizeState();
      return;
    }
    if (this._liveResizeSettling)
      if (drawBuffer.width === r && drawBuffer.height === a) {
        this._liveResizeSettling = false;
        this.resetResizeBurst(r, a);
      } else return;
    if (drawBuffer.width === r && drawBuffer.height === a) {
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
    let desktopWindow = e.context?.getDesktopWindow() ?? null;
    let r = e;
    for (; r.parent != null && r.parent !== desktopWindow;) r = r.parent;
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
  registerResizeBurst(lastResizeWidth, lastResizeHeight) {
    let currentTime = this.getCurrentTime();
    if (lastResizeWidth !== this._lastResizeWidth || lastResizeHeight !== this._lastResizeHeight) {
      if (currentTime - this._lastResizeTime <= WindowRendererItem.LIVE_RESIZE_BURST_WINDOW_MS) {
        this._resizeBurstCount += 1;
      } else {
        this._resizeBurstCount = 1;
      }
      this._lastResizeWidth = lastResizeWidth;
      this._lastResizeHeight = lastResizeHeight;
      this._lastResizeTime = currentTime;
    }
    return this._resizeBurstCount >= WindowRendererItem.LIVE_RESIZE_BURST_COUNT;
  }
  resetResizeBurst(lastResizeWidth, lastResizeHeight) {
    this._resizeBurstCount = 0;
    this._lastResizeWidth = lastResizeWidth;
    this._lastResizeHeight = lastResizeHeight;
    this._lastResizeTime = this.getCurrentTime();
  }
  getCurrentTime() {
    return globalThis.performance?.now?.() ?? Date.now();
  }
  drawRect(bitmapData, t, r) {
    for (let i = t.left; i < t.right; i++) {
      bitmapData.setPixel32(i, t.top, r);
      bitmapData.setPixel32(i, t.bottom - 1, r);
    }
    for (let i = t.top; i < t.bottom; i++) {
      bitmapData.setPixel32(t.left, i, r);
      bitmapData.setPixel32(t.right - 1, i, r);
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
