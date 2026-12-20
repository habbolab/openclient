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
  render(windowModel, drawLocation, clipRegion, maskRect, bitmapData) {
    let skinRendererByTypeAndStyle =
      this._skinContainer?.getSkinRendererByTypeAndStyle(windowModel.type, windowModel.style) ?? null;
    let renderType = windowModel.background ? WindowRendererItem.RENDER_TYPE_FILL : WindowRendererItem.RENDER_TYPE_NULL;
    if (skinRendererByTypeAndStyle != null && skinRendererByTypeAndStyle.isStateDrawable(this._actualState)) {
      renderType = WindowRendererItem.RENDER_TYPE_SKIN;
    }
    let bufferWidth = Math.max(windowModel.renderingWidth, 1);
    let bufferHeight = Math.max(windowModel.renderingHeight, 1);
    let flashRectangle = new FlashRectangle(0, 0, bufferWidth, bufferHeight);
    let needsFill = true;
    let windowName = String(windowModel.name ?? windowModel._name ?? windowModel.constructor?.name ?? "unknown");
    let withNameSuffix = __name((label) => `${label}:${windowName}`, "withNameSuffix");
    let ownsGraphicContext = !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
    let cascadePending = ownsGraphicContext && this._cascadePending;
    let usesParentContext = !ownsGraphicContext;
    let graphicContext = windowModel.getGraphicContext(false);
    let concreteContext = graphicContext instanceof GraphicContext ? graphicContext : null;
    let liveResizeApproximated = false;
    if (graphicContext != null) {
      if (graphicContext instanceof GraphicContext) {
        this.updateLiveResizeState(windowModel, graphicContext, bufferWidth, bufferHeight);
        graphicContext.liveResizeActive = this._liveResizeActive;
      }
      if (!graphicContext.visible) {
        graphicContext.visible = true;
      }
      let forceClipping = windowModel.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING);
      let resizedBitmapData = measureResizeProfile(
        "WindowRendererItem.render.setDrawRegion",
        () =>
          graphicContext.setDrawRegion(
            windowModel.renderingRectangle,
            !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT),
            forceClipping ? maskRect : null,
          ),
        "byPhaseWindow",
        withNameSuffix("WindowRendererItem.render.setDrawRegion"),
      );
      if (resizedBitmapData != null) {
        bitmapData = resizedBitmapData;
        this._refresh = true;
        concreteContext?.invalidateDropShadow();
      } else if (ownsGraphicContext) {
        let drawBuffer = graphicContext.fetchDrawBuffer();
        if (drawBuffer instanceof BitmapData) {
          bitmapData = drawBuffer;
        }
      }
      liveResizeApproximated = graphicContext instanceof GraphicContext && graphicContext.liveResizeApproximation;
    }
    if (liveResizeApproximated && ownsGraphicContext) {
      recordResizeProfileSample(
        "WindowRendererItem.render.liveResizeApproximation",
        0,
        "byPhaseWindow",
        withNameSuffix("WindowRendererItem.render.liveResizeApproximation"),
      );
      graphicContext.blend = windowModel.blend;
      this._lastRenderedState = this._actualState;
      return bitmapData;
    }
    if (
      (renderType === WindowRendererItem.RENDER_TYPE_SKIN ||
        (usesParentContext && renderType !== WindowRendererItem.RENDER_TYPE_NULL)) &&
      (this._buffer == null || this._buffer.width < bufferWidth || this._buffer.height < bufferHeight)
    ) {
      measureResizeProfile(
        "WindowRendererItem.render.allocateBuffer",
        () => {
          let roundedWidth = this.roundBufferSize(bufferWidth);
          let roundedHeight = this.roundBufferSize(bufferHeight);
          this._buffer?.dispose();
          this._buffer = new TrackedBitmapData(this, roundedWidth, roundedHeight, true, windowModel.color);
          this._refresh = true;
          needsFill = false;
          recordResizeProfileSample(
            "WindowRendererItem.render.allocateBuffer.bytes",
            roundedWidth * roundedHeight * 4,
            "byAllocationOwner",
            windowName,
          );
        },
        "byPhaseWindow",
        withNameSuffix("WindowRendererItem.render.allocateBuffer"),
      );
    }
    if (renderType === WindowRendererItem.RENDER_TYPE_NULL) {
      if (ownsGraphicContext && bitmapData != null) {
        this._refresh = false;
        bitmapData.fillRect(clipRegion, 0);
        concreteContext?.invalidateDropShadow();
        if (this.shouldCaptureOwnContextBase(windowModel)) {
          this.captureOwnContextBase(bitmapData, flashRectangle, withNameSuffix);
        }
        this._ownContextBaseDrawn = true;
      }
      this._lastRenderedState = this._actualState;
      return bitmapData;
    }
    if (bitmapData == null || (usesParentContext && this._buffer == null)) {
      this._lastRenderedState = this._actualState;
      return bitmapData;
    }
    if (ownsGraphicContext && cascadePending && !this._refresh && this._ownContextBaseDrawn && this._buffer != null) {
      bitmapData.lock();
      this.restoreOwnContextBase(bitmapData, drawLocation, clipRegion, withNameSuffix);
      bitmapData.unlock();
    }
    if (renderType === WindowRendererItem.RENDER_TYPE_SKIN && skinRendererByTypeAndStyle != null) {
      if ((bitmapData.lock(), ownsGraphicContext)) {
        if (this._refresh) {
          bitmapData.fillRect(clipRegion, 0);
          this._refresh = false;
          if (needsFill) {
            this._buffer?.fillRect(flashRectangle, windowModel.color);
          }
          measureResizeProfile(
            "WindowRendererItem.render.skinDraw",
            () => {
              skinRendererByTypeAndStyle.draw(windowModel, this._buffer, flashRectangle, this._actualState, false);
            },
            "byPhaseWindow",
            withNameSuffix("WindowRendererItem.render.skinDraw"),
          );
        }
        measureResizeProfile(
          "WindowRendererItem.render.finalCopyPixels",
          () => {
            bitmapData?.copyPixels(this._buffer, clipRegion, drawLocation, null, null, true);
          },
          "byPhaseWindow",
          withNameSuffix("WindowRendererItem.render.finalCopyPixels"),
        );
        concreteContext?.invalidateDropShadow();
        if (this.shouldCaptureOwnContextBase(windowModel)) {
          this.captureOwnContextBase(bitmapData, flashRectangle, withNameSuffix);
        }
        if (graphicContext != null) {
          graphicContext.blend = windowModel.blend;
        }
      } else {
        if (this._refresh) {
          this._refresh = false;
          if (needsFill) {
            this._buffer?.fillRect(flashRectangle, windowModel.color);
          }
          measureResizeProfile(
            "WindowRendererItem.render.skinDraw",
            () => {
              skinRendererByTypeAndStyle.draw(windowModel, this._buffer, flashRectangle, this._actualState, false);
            },
            "byPhaseWindow",
            withNameSuffix("WindowRendererItem.render.skinDraw"),
          );
        }
        let blendMode = BlendMode.NORMAL;
        if (windowModel.tags != null)
          for (let tag of windowModel.tags)
            if (tag.indexOf("BLEND_") === 0) {
              blendMode = tag.substring(6).toLowerCase();
            }
        if ((windowModel.blend < 1 || blendMode !== BlendMode.NORMAL) && !ownsGraphicContext) {
          WindowRendererItem.MATRIX.tx = drawLocation.x - clipRegion.x;
          WindowRendererItem.MATRIX.ty = drawLocation.y - clipRegion.y;
          WindowRendererItem.COLOR_TRANSFORM.redMultiplier = 1;
          WindowRendererItem.COLOR_TRANSFORM.greenMultiplier = 1;
          WindowRendererItem.COLOR_TRANSFORM.blueMultiplier = 1;
          WindowRendererItem.COLOR_TRANSFORM.alphaMultiplier = windowModel.blend;
          WindowRendererItem.COLOR_TRANSFORM.redOffset = 0;
          WindowRendererItem.COLOR_TRANSFORM.greenOffset = 0;
          WindowRendererItem.COLOR_TRANSFORM.blueOffset = 0;
          WindowRendererItem.COLOR_TRANSFORM.alphaOffset = 0;
          clipRegion.offset(WindowRendererItem.MATRIX.tx, WindowRendererItem.MATRIX.ty);
          measureResizeProfile(
            "WindowRendererItem.render.finalBlendDraw",
            () => {
              bitmapData?.draw(
                this._buffer,
                WindowRendererItem.MATRIX,
                WindowRendererItem.COLOR_TRANSFORM,
                blendMode,
                clipRegion,
                false,
              );
            },
            "byPhaseWindow",
            withNameSuffix("WindowRendererItem.render.finalBlendDraw"),
          );
          clipRegion.offset(-WindowRendererItem.MATRIX.tx, -WindowRendererItem.MATRIX.ty);
        } else {
          measureResizeProfile(
            "WindowRendererItem.render.finalCopyPixels",
            () => {
              bitmapData?.copyPixels(this._buffer, clipRegion, drawLocation, null, null, true);
            },
            "byPhaseWindow",
            withNameSuffix("WindowRendererItem.render.finalCopyPixels"),
          );
        }
      }
    } else if (renderType === WindowRendererItem.RENDER_TYPE_FILL) {
      bitmapData.lock();
      if (ownsGraphicContext) {
        measureResizeProfile(
          "WindowRendererItem.render.finalFillRect",
          () => {
            bitmapData?.fillRect(
              new FlashRectangle(drawLocation.x, drawLocation.y, clipRegion.width, clipRegion.height),
              windowModel.color,
            );
          },
          "byPhaseWindow",
          withNameSuffix("WindowRendererItem.render.finalFillRect"),
        );
        if (this._refresh) {
          this._refresh = false;
          concreteContext?.invalidateDropShadow();
          if (this.shouldCaptureOwnContextBase(windowModel)) {
            this.captureOwnContextBase(bitmapData, flashRectangle, withNameSuffix);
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
            bitmapData?.copyPixels(this._buffer, clipRegion, drawLocation, null, null, true);
          },
          "byPhaseWindow",
          withNameSuffix("WindowRendererItem.render.finalCopyPixels"),
        );
      }
    }
    if (WindowRendererItem.debug) {
      this.drawRect(
        bitmapData,
        new FlashRectangle(drawLocation.x, drawLocation.y, clipRegion.width, clipRegion.height),
        4278190080 | Math.floor(Math.random() * 16777215),
      );
    }
    bitmapData.unlock();
    this._lastRenderedState = this._actualState;
    if (ownsGraphicContext) {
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
  invalidate(windowModel, redrawFlag) {
    let changed = false;
    switch (redrawFlag) {
      case WindowRedrawFlag.REDRAW:
        this.resetLiveResizeState();
        this._ownContextBaseDrawn = false;
        this._cascadePending = false;
        this._refresh = true;
        changed = true;
        break;
      case WindowRedrawFlag.RESIZE:
        this._cascadePending = false;
        this._refresh = true;
        this.suspendLiveResize();
        changed = true;
        break;
      case WindowRedrawFlag.RELOCATE:
        if (windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) changed = true;
        else {
          let graphicContext = windowModel.getGraphicContext(true);
          graphicContext.setDrawRegion(windowModel.renderingRectangle, false, null);
          if (!graphicContext.visible) {
            changed = true;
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
          changed = true;
        }
        break;
      case WindowRedrawFlag.BLEND:
        if (windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
          this._refresh = true;
          changed = true;
        } else {
          let graphicContext = windowModel.getGraphicContext(true);
          graphicContext.blend = windowModel.blend;
        }
        break;
      case WindowRedrawFlag.CASCADE:
        this._cascadePending = true;
        changed = true;
        break;
    }
    return changed;
  }
  clearCascadePending() {
    this._cascadePending = false;
  }
  invalidateOwnContextBase(window) {
    if (!window.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      this.resetLiveResizeState();
      this._cascadePending = false;
      this._ownContextBaseDrawn = false;
      this._refresh = true;
    }
  }
  restoreOwnContextBase(bitmapData, drawLocation, clipRegion, withNameSuffix) {
    let buffer = this._buffer;
    if (buffer != null) {
      measureResizeProfile(
        "WindowRendererItem.render.restoreOwnGcBase",
        () => {
          bitmapData.copyPixels(buffer, clipRegion, drawLocation, null, null, false);
        },
        "byPhaseWindow",
        withNameSuffix("WindowRendererItem.render.restoreOwnGcBase"),
      );
    }
  }
  captureOwnContextBase(bitmapData, region, withNameSuffix) {
    let width = Math.max(1, Math.ceil(region.width));
    let height = Math.max(1, Math.ceil(region.height));
    if (this._buffer == null || this._buffer.width < width || this._buffer.height < height) {
      let roundedWidth = this.roundBufferSize(width);
      let roundedHeight = this.roundBufferSize(height);
      this._buffer?.dispose();
      this._buffer = new TrackedBitmapData(this, roundedWidth, roundedHeight, true, 0);
    }
    measureResizeProfile(
      "WindowRendererItem.render.captureOwnGcBase",
      () => {
        this._buffer?.copyPixels(bitmapData, region, WindowRendererItem.POINT_ZERO, null, null, false);
      },
      "byPhaseWindow",
      withNameSuffix("WindowRendererItem.render.captureOwnGcBase"),
    );
  }
  shouldCaptureOwnContextBase(window) {
    return false;
  }
  hasDescendantWithOwnContext(window) {
    let children = window.children ?? null;
    if (children == null || children.length === 0) return false;
    for (let child of children)
      if (
        child.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) ||
        child.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING) ||
        this.hasDescendantWithOwnContext(child)
      )
        return true;
    return false;
  }
  updateLiveResizeState(window, graphicContext, width, height) {
    if (window.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      this.resetLiveResizeState();
      return;
    }
    if (width * height < WindowRendererItem.LIVE_RESIZE_MIN_AREA) {
      this.resetLiveResizeState();
      return;
    }
    if (this.isLiveResizeSuspended()) {
      this.resetLiveResizeState();
      return;
    }
    if (!(graphicContext instanceof GraphicContext)) {
      this.resetLiveResizeState();
      return;
    }
    if (!this._ownContextBaseDrawn) {
      this.resetLiveResizeState();
      return;
    }
    let drawBuffer = graphicContext.fetchDrawBuffer();
    if (!(drawBuffer instanceof BitmapData)) {
      this.resetLiveResizeState();
      return;
    }
    if (this._liveResizeSettling)
      if (drawBuffer.width === width && drawBuffer.height === height) {
        this._liveResizeSettling = false;
        this.resetResizeBurst(width, height);
      } else return;
    if (drawBuffer.width === width && drawBuffer.height === height) {
      this.resetResizeBurst(width, height);
      return;
    }
    if (this.registerResizeBurst(width, height)) {
      this._liveResizeActive = true;
      WindowRendererItem._liveResizeItems.add(this);
      WindowRendererItem._liveResizeRootWindows.add(this.getTopLevelWindowOf(window));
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
  getTopLevelWindowOf(window) {
    let desktopWindow = window.context?.getDesktopWindow() ?? null;
    let topLevel = window;
    for (; topLevel.parent != null && topLevel.parent !== desktopWindow;) topLevel = topLevel.parent;
    return topLevel;
  }
  static scheduleLiveResizeSettle() {
    if (WindowRendererItem._liveResizeSettleTimer != null) {
      globalThis.clearTimeout(WindowRendererItem._liveResizeSettleTimer);
    }
    WindowRendererItem._liveResizeSettleTimer = globalThis.setTimeout(() => {
      WindowRendererItem._liveResizeSettleTimer = null;
      let rootWindows = Array.from(WindowRendererItem._liveResizeRootWindows);
      WindowRendererItem._liveResizeRootWindows.clear();
      for (let item of WindowRendererItem._liveResizeItems) {
        item._liveResizeActive = false;
        item._liveResizeSettling = true;
      }
      WindowRendererItem._liveResizeItems.clear();
      for (let rootWindow of rootWindows)
        if (!rootWindow.disposed) {
          rootWindow.context?.invalidate(rootWindow, null, WindowRedrawFlag.REDRAW);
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
  drawRect(bitmapData, rectangle, color) {
    for (let i = rectangle.left; i < rectangle.right; i++) {
      bitmapData.setPixel32(i, rectangle.top, color);
      bitmapData.setPixel32(i, rectangle.bottom - 1, color);
    }
    for (let i = rectangle.top; i < rectangle.bottom; i++) {
      bitmapData.setPixel32(rectangle.left, i, color);
      bitmapData.setPixel32(rectangle.right - 1, i, color);
    }
  }
  roundBufferSize(size) {
    let clamped = Math.max(1, Math.ceil(size));
    let step =
      clamped <= 256
        ? WindowRendererItem.BUFFER_STEP_SMALL
        : clamped <= 1024
          ? WindowRendererItem.BUFFER_STEP_MEDIUM
          : WindowRendererItem.BUFFER_STEP_LARGE;
    return Math.ceil(clamped / step) * step;
  }
};
