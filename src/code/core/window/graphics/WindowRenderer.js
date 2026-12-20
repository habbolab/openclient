var WindowRenderer = class WindowRenderer {
  static {
    __name(this, "WindowRenderer");
  }
  static RECT = new FlashRectangle();
  static MAX_DIRTY_REGIONS_PER_WINDOW = 3;
  static MAX_DISTANCE_BEFORE_COMBINE = 10;
  static POINT_ZERO = new FlashPoint();
  _debug = false;
  _disposed = false;
  _skinContainer;
  _rendererItemsByWindow = new Map();
  _renderQueueWindows = [];
  _renderQueueRegions = [];
  _drawLocation = new FlashPoint();
  _clipRegion = new FlashRectangle();
  _dirtyRegion = new FlashRectangle();
  _windowRenderingRect = new FlashRectangle();
  get disposed() {
    return this._disposed;
  }
  set debug(debug) {
    this._debug = debug;
  }
  get debug() {
    return this._debug;
  }
  constructor(skinContainer) {
    this._skinContainer = skinContainer;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      for (let item of this._rendererItemsByWindow.values()) item.dispose();
      this._rendererItemsByWindow.clear();
      this._renderQueueWindows = [];
      this._renderQueueRegions = [];
    }
  }
  purge(windowModel = null, parentVisible = true) {
    if (windowModel != null) {
      if (!windowModel.visible || !parentVisible) {
        let rendererItem = this._rendererItemsByWindow.get(windowModel);
        if (rendererItem != null) {
          rendererItem.dispose();
          this._rendererItemsByWindow.delete(windowModel);
        }
        parentVisible = false;
      }
      let branchWindow = windowModel;
      if (branchWindow.children != null)
        for (let childWindow of branchWindow.children) this.purge(childWindow, parentVisible);
      return;
    }
    let windowsToPurge = [];
    for (let trackedWindow of this._rendererItemsByWindow.keys())
      if (
        !trackedWindow.visible ||
        !parentVisible ||
        (trackedWindow.parent == null && !(trackedWindow instanceof Object && "numChildren" in trackedWindow))
      ) {
        windowsToPurge.push(trackedWindow);
      }
    for (; windowsToPurge.length > 0;) this.purge(windowsToPurge.pop() ?? null, parentVisible);
  }
  addToRenderQueue(windowModel, region, redrawFlag) {
    if (region == null) {
      this._dirtyRegion.x = 0;
      this._dirtyRegion.y = 0;
      this._dirtyRegion.width = windowModel.renderingWidth;
      this._dirtyRegion.height = windowModel.renderingHeight;
    } else {
      if (region.isEmpty()) return;
      this._dirtyRegion.x = Math.floor(region.x);
      this._dirtyRegion.y = Math.floor(region.y);
      this._dirtyRegion.width = Math.ceil(region.right) - this._dirtyRegion.x;
      this._dirtyRegion.height = Math.ceil(region.bottom) - this._dirtyRegion.y;
    }
    if (this._dirtyRegion.isEmpty() || !this.getWindowRendererItem(windowModel).invalidate(windowModel, redrawFlag))
      return;
    if (
      windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) ||
      windowModel.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)
    ) {
      let desktopWindow = windowModel.context.getDesktopWindow();
      for (;;) {
        let parent = windowModel.parent;
        if (parent == null) return;
        if (parent === desktopWindow) break;
        if (!parent.visible) return;
        let renderingWidth = parent.renderingWidth;
        let renderingHeight = parent.renderingHeight;
        this._dirtyRegion.offset(windowModel.renderingX, windowModel.renderingY);
        if (parent.clipping) {
          if (
            this._dirtyRegion.x > renderingWidth ||
            this._dirtyRegion.y > renderingHeight ||
            this._dirtyRegion.right < 0 ||
            this._dirtyRegion.bottom < 0
          )
            return;
          if (this._dirtyRegion.x < 0) {
            this._dirtyRegion.width += this._dirtyRegion.x;
            this._dirtyRegion.x = 0;
          }
          if (this._dirtyRegion.y < 0) {
            this._dirtyRegion.height += this._dirtyRegion.y;
            this._dirtyRegion.y = 0;
          }
          if (this._dirtyRegion.right > renderingWidth) {
            this._dirtyRegion.right = renderingWidth;
          }
          if (this._dirtyRegion.bottom > renderingHeight) {
            this._dirtyRegion.bottom = renderingHeight;
          }
        }
        if (this._dirtyRegion.isEmpty()) return;
        windowModel = parent;
        if (
          !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) &&
          !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)
        )
          break;
      }
    }
    this.getWindowRendererItem(windowModel).invalidate(windowModel, WindowRedrawFlag.CASCADE);
    let index = this._renderQueueWindows.indexOf(windowModel);
    if (index >= 0) {
      let regions = this._renderQueueRegions[index] ?? [];
      let mergedRegion = this._dirtyRegion;
      if (regions.length > WindowRenderer.MAX_DIRTY_REGIONS_PER_WINDOW) {
        let lastRegion = regions.pop();
        if (lastRegion != null) {
          mergedRegion = mergedRegion.union(lastRegion);
        }
      }
      let regionIndex = 0;
      for (; regionIndex < regions.length;) {
        let existingRegion = regions[regionIndex];
        if (
          existingRegion != null &&
          WindowRenderer.areRectanglesCloseEnough(
            existingRegion,
            mergedRegion,
            WindowRenderer.MAX_DISTANCE_BEFORE_COMBINE,
          )
        ) {
          regions.splice(regionIndex, 1);
          mergedRegion = mergedRegion.union(existingRegion);
          regionIndex = 0;
          continue;
        }
        regionIndex += 1;
      }
      regions.push(mergedRegion === this._dirtyRegion ? mergedRegion.clone() : mergedRegion);
      return;
    }
    this._renderQueueWindows.push(windowModel);
    this._renderQueueRegions.push([this._dirtyRegion.clone()]);
  }
  static areRectanglesCloseEnough(first, second, maxDistance) {
    return first.intersects(second)
      ? true
      : (first.left > second.left ? first.left - second.right : second.left - first.right) <= maxDistance &&
          (first.top > second.top ? first.top - second.bottom : second.top - first.bottom) <= maxDistance;
  }
  clearRenderQueue() {
    this._renderQueueWindows = [];
    this._renderQueueRegions = [];
  }
  invalidate(context, unused) {
    let desktopWindow = context.getDesktopWindow();
    let index = desktopWindow.numChildren;
    for (; index-- > 0;) {
      let window = desktopWindow.getChildAt(index);
      if (window != null) {
        this.addToRenderQueue(window, null, WindowRedrawFlag.REDRAW);
      }
    }
  }
  getWindowRendererItem(windowModel) {
    let rendererItem = this._rendererItemsByWindow.get(windowModel) ?? null;
    if (rendererItem == null) {
      rendererItem = this.registerRenderable(windowModel);
    }
    return rendererItem;
  }
  registerRenderable(windowModel) {
    let rendererItem = this._rendererItemsByWindow.get(windowModel) ?? null;
    if (rendererItem == null) {
      rendererItem = new WindowRendererItem(this._skinContainer);
      this._rendererItemsByWindow.set(windowModel, rendererItem);
      rendererItem.invalidate(windowModel, WindowRedrawFlag.STATE);
    }
    if (!windowModel.hasEventListener(WindowDisposeEvent.WINDOW_EVENT_DISPOSE)) {
      windowModel.addEventListener(WindowDisposeEvent.WINDOW_EVENT_DISPOSE, this.windowDisposedCallback);
    }
    return rendererItem;
  }
  removeRenderable(windowModel) {
    windowModel.removeEventListener(WindowDisposeEvent.WINDOW_EVENT_DISPOSE, this.windowDisposedCallback);
    let rendererItem = this._rendererItemsByWindow.get(windowModel);
    if (rendererItem != null) {
      rendererItem.dispose();
      this._rendererItemsByWindow.delete(windowModel);
    }
  }
  windowDisposedCallback = __name((...args) => {
    let [event] = args;
    if (event instanceof WindowDisposeEvent && event.window != null) {
      this.removeRenderable(event.window);
    }
  }, "windowDisposedCallback");
  getDrawBufferForRenderable(windowModel) {
    let rendererItem = this._rendererItemsByWindow.get(windowModel) ?? null;
    if (rendererItem == null) {
      let flashRectangle = new FlashRectangle(0, 0, windowModel.renderingWidth, windowModel.renderingHeight);
      let trackedBitmapData = new TrackedBitmapData(this, windowModel.renderingWidth, windowModel.renderingHeight);
      rendererItem = this.registerRenderable(windowModel);
      rendererItem.invalidate(windowModel, WindowRedrawFlag.REDRAW);
      rendererItem.render(
        windowModel,
        WindowRenderer.POINT_ZERO,
        flashRectangle,
        windowModel.renderingRectangle,
        trackedBitmapData,
      );
      trackedBitmapData.dispose();
    }
    return rendererItem?.buffer ?? null;
  }
  render() {
    for (; this._renderQueueWindows.length > 0 && this._renderQueueRegions.length > 0;) {
      let window = this._renderQueueWindows.pop();
      let regions = this._renderQueueRegions.pop();
      if (window == null || regions == null || window.disposed) continue;
      let windowRendererItem = this.getWindowRendererItem(window);
      let drawBuffer = window.fetchDrawBuffer();
      let lockedBuffer = drawBuffer;
      try {
        lockedBuffer?.lock();
        for (let region of regions) {
          this._windowRenderingRect.x = window.renderingX;
          this._windowRenderingRect.y = window.renderingY;
          this._windowRenderingRect.width = window.renderingWidth;
          this._windowRenderingRect.height = window.renderingHeight;
          let resultBuffer = this.renderWindowBranch(window, region, this._windowRenderingRect, drawBuffer);
          if (resultBuffer !== lockedBuffer) {
            resultBuffer?.lock();
            lockedBuffer?.unlock();
            lockedBuffer = resultBuffer;
          }
          drawBuffer = resultBuffer;
        }
      } finally {
        lockedBuffer?.unlock();
        windowRendererItem.clearCascadePending();
      }
    }
  }
  renderWindowBranch(windowModel, dirtyRegion, renderingRect, bitmapData) {
    let graphicContext = windowModel.getGraphicContext(false);
    if (
      graphicContext != null &&
      ((graphicContext.visible = windowModel.visible), graphicContext instanceof GraphicContext)
    ) {
      let displayObject = graphicContext.getDisplayObject();
      if (displayObject instanceof Bitmap) {
        displayObject.visible = !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
      }
    }
    if (!windowModel.visible) {
      if (graphicContext instanceof GraphicContext) {
        graphicContext.updateDropShadow();
      }
      return bitmapData;
    }
    this._drawLocation.x = windowModel.renderingX;
    this._drawLocation.y = windowModel.renderingY;
    if (!WindowRenderer.getDrawLocationAndClipRegion(windowModel, dirtyRegion, this._drawLocation, this._clipRegion)) {
      if (
        !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) &&
        windowModel.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)
      ) {
        if (graphicContext == null) {
          graphicContext = windowModel.getGraphicContext(true);
        }
        graphicContext.setDrawRegion(windowModel.renderingRectangle, false, this._clipRegion);
        graphicContext.visible = false;
      }
      return bitmapData;
    }
    if (windowModel.clipping) {
      renderingRect = renderingRect.intersection(windowModel.renderingRectangle);
    }
    renderingRect.offset(-windowModel.x, -windowModel.y);
    bitmapData = this.getWindowRendererItem(windowModel).render(
      windowModel,
      this._drawLocation,
      this._clipRegion,
      renderingRect,
      bitmapData,
    );
    let container = windowModel;
    if (container.children == null) {
      if (graphicContext instanceof GraphicContext) {
        graphicContext.updateDropShadow();
      }
      renderingRect.offset(windowModel.renderingX, windowModel.renderingY);
      return bitmapData;
    }
    let clippedRegion = windowModel.clipping ? dirtyRegion.clone() : dirtyRegion;
    if (windowModel.clipping) {
      if (clippedRegion.x < 0) {
        clippedRegion.width += clippedRegion.x;
        clippedRegion.x = 0;
      }
      if (clippedRegion.y < 0) {
        clippedRegion.height += clippedRegion.y;
        clippedRegion.y = 0;
      }
      if (clippedRegion.width > windowModel.width) {
        clippedRegion.width = windowModel.renderingWidth;
      }
      if (clippedRegion.height > windowModel.height) {
        clippedRegion.height = windowModel.renderingHeight;
      }
    }
    for (let child of container.children)
      if (
        ((WindowRenderer.RECT.x = child.x),
        (WindowRenderer.RECT.y = child.y),
        (WindowRenderer.RECT.width = child.width),
        (WindowRenderer.RECT.height = child.height),
        WindowRenderer.RECT.intersects(clippedRegion))
      ) {
        if (child.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
          clippedRegion.offset(-child.x, -child.y);
          bitmapData = this.renderWindowBranch(child, clippedRegion, renderingRect, bitmapData);
          clippedRegion.offset(child.x, child.y);
        } else if (child.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)) {
          clippedRegion.offset(-child.x, -child.y);
          this.renderWindowBranch(child, clippedRegion, renderingRect, child.fetchDrawBuffer());
          clippedRegion.offset(child.x, child.y);
        } else if (child.visible) {
          let contextWindow = child;
          if (contextWindow.hasGraphicsContext()) {
            let rendererItem = this._rendererItemsByWindow.get(child) ?? null;
            if (rendererItem == null || rendererItem.needsRedraw(child)) {
              this.renderWindowBranch(
                child,
                new FlashRectangle(0, 0, child.renderingWidth, child.renderingHeight),
                renderingRect,
                child.fetchDrawBuffer(),
              );
            } else {
              contextWindow.getGraphicContext(true).visible = true;
            }
          }
        }
      } else if (!WindowRenderer.RECT.intersects(renderingRect)) {
        let contextWindow = child;
        if (contextWindow.hasGraphicsContext()) {
          contextWindow.getGraphicContext(true).visible = false;
        }
      }
    if (graphicContext instanceof GraphicContext) {
      graphicContext.updateDropShadow();
    }
    renderingRect.offset(windowModel.renderingX, windowModel.renderingY);
    return bitmapData;
  }
  static getDrawLocationAndClipRegion(windowModel, dirtyRegion, drawLocation, clipRegion) {
    let intersects = true;
    clipRegion.x = 0;
    clipRegion.y = 0;
    clipRegion.width = windowModel.renderingWidth;
    clipRegion.height = windowModel.renderingHeight;
    if (windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      if (windowModel.parent != null) {
        intersects = WindowRenderer.childRectToClippedDrawRegion(windowModel.parent, drawLocation, clipRegion);
      } else {
        drawLocation.x = 0;
        drawLocation.y = 0;
      }
    } else {
      if (windowModel.parent != null && windowModel.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)) {
        intersects = WindowRenderer.childRectToClippedDrawRegion(windowModel.parent, drawLocation, clipRegion);
        drawLocation.x = clipRegion.x;
        drawLocation.y = clipRegion.y;
      } else {
        drawLocation.x = 0;
        drawLocation.y = 0;
      }
    }
    if (dirtyRegion.x > clipRegion.x) {
      let offsetX = dirtyRegion.x - clipRegion.x;
      drawLocation.x += offsetX;
      clipRegion.x += offsetX;
      clipRegion.width -= offsetX;
    }
    if (dirtyRegion.y > clipRegion.y) {
      let offsetY = dirtyRegion.y - clipRegion.y;
      drawLocation.y += offsetY;
      clipRegion.y += offsetY;
      clipRegion.height -= offsetY;
    }
    if (dirtyRegion.right < clipRegion.right) {
      clipRegion.width -= clipRegion.right - dirtyRegion.right;
    }
    if (dirtyRegion.bottom < clipRegion.bottom) {
      clipRegion.height -= clipRegion.bottom - dirtyRegion.bottom;
    }
    return intersects && clipRegion.width > 0 && clipRegion.height > 0;
  }
  static childRectToClippedDrawRegion(windowModel, childRect, drawRegion) {
    if (windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      let renderingX = windowModel.renderingX;
      let renderingY = windowModel.renderingY;
      childRect.offset(renderingX, renderingY);
      if (windowModel.clipping) {
        if (childRect.x < renderingX) {
          let offsetX = renderingX - childRect.x;
          drawRegion.x += offsetX;
          drawRegion.width -= offsetX;
          childRect.x = renderingX;
        }
        if (childRect.x < 0) {
          drawRegion.x -= childRect.x;
          drawRegion.width += childRect.x;
          childRect.x = 0;
        }
        if (childRect.y < renderingY) {
          let offsetY = renderingY - childRect.y;
          drawRegion.y += offsetY;
          drawRegion.height -= offsetY;
          childRect.y = renderingY;
        }
        if (childRect.y < 0) {
          drawRegion.y -= childRect.y;
          drawRegion.height += childRect.y;
          childRect.y = 0;
        }
        if (childRect.x + drawRegion.width > renderingX + windowModel.renderingWidth) {
          drawRegion.width -= childRect.x + drawRegion.width - (renderingX + windowModel.renderingWidth);
        }
        if (childRect.y + drawRegion.height > renderingY + windowModel.renderingHeight) {
          drawRegion.height -= childRect.y + drawRegion.height - (renderingY + windowModel.renderingHeight);
        }
      }
      if (windowModel.parent != null) {
        WindowRenderer.childRectToClippedDrawRegion(windowModel.parent, childRect, drawRegion);
      }
    } else if (windowModel.clipping) {
      if (childRect.x < 0) {
        let negativeX = childRect.x;
        drawRegion.x -= negativeX;
        drawRegion.width += negativeX;
        childRect.x = 0;
      }
      if (childRect.y < 0) {
        let negativeY = childRect.y;
        drawRegion.y -= negativeY;
        drawRegion.height += negativeY;
        childRect.y = 0;
      }
    }
    return drawRegion.width > 0 && drawRegion.height > 0;
  }
};
