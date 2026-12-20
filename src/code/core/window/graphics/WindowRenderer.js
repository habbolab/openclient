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
      for (let e of this._rendererItemsByWindow.values()) e.dispose();
      this._rendererItemsByWindow.clear();
      this._renderQueueWindows = [];
      this._renderQueueRegions = [];
    }
  }
  purge(windowModel = null, t = true) {
    if (windowModel != null) {
      if (!windowModel.visible || !t) {
        let s = this._rendererItemsByWindow.get(windowModel);
        if (s != null) {
          s.dispose();
          this._rendererItemsByWindow.delete(windowModel);
        }
        t = false;
      }
      let a = windowModel;
      if (a.children != null) for (let s of a.children) this.purge(s, t);
      return;
    }
    let r = [];
    for (let a of this._rendererItemsByWindow.keys())
      if (!a.visible || !t || (a.parent == null && !(a instanceof Object && "numChildren" in a))) {
        r.push(a);
      }
    for (; r.length > 0;) this.purge(r.pop() ?? null, t);
  }
  addToRenderQueue(windowModel, t, r) {
    if (t == null) {
      this._dirtyRegion.x = 0;
      this._dirtyRegion.y = 0;
      this._dirtyRegion.width = windowModel.renderingWidth;
      this._dirtyRegion.height = windowModel.renderingHeight;
    } else {
      if (t.isEmpty()) return;
      this._dirtyRegion.x = Math.floor(t.x);
      this._dirtyRegion.y = Math.floor(t.y);
      this._dirtyRegion.width = Math.ceil(t.right) - this._dirtyRegion.x;
      this._dirtyRegion.height = Math.ceil(t.bottom) - this._dirtyRegion.y;
    }
    if (this._dirtyRegion.isEmpty() || !this.getWindowRendererItem(windowModel).invalidate(windowModel, r)) return;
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
      let s = this._renderQueueRegions[index] ?? [];
      let o = this._dirtyRegion;
      if (s.length > WindowRenderer.MAX_DIRTY_REGIONS_PER_WINDOW) {
        let c = s.pop();
        if (c != null) {
          o = o.union(c);
        }
      }
      let d = 0;
      for (; d < s.length;) {
        let c = s[d];
        if (c != null && WindowRenderer.areRectanglesCloseEnough(c, o, WindowRenderer.MAX_DISTANCE_BEFORE_COMBINE)) {
          s.splice(d, 1);
          o = o.union(c);
          d = 0;
          continue;
        }
        d += 1;
      }
      s.push(o === this._dirtyRegion ? o.clone() : o);
      return;
    }
    this._renderQueueWindows.push(windowModel);
    this._renderQueueRegions.push([this._dirtyRegion.clone()]);
  }
  static areRectanglesCloseEnough(e, t, r) {
    return e.intersects(t)
      ? true
      : (e.left > t.left ? e.left - t.right : t.left - e.right) <= r &&
          (e.top > t.top ? e.top - t.bottom : t.top - e.bottom) <= r;
  }
  clearRenderQueue() {
    this._renderQueueWindows = [];
    this._renderQueueRegions = [];
  }
  invalidate(e, t) {
    let desktopWindow = e.getDesktopWindow();
    let a = desktopWindow.numChildren;
    for (; a-- > 0;) {
      let s = desktopWindow.getChildAt(a);
      if (s != null) {
        this.addToRenderQueue(s, null, WindowRedrawFlag.REDRAW);
      }
    }
  }
  getWindowRendererItem(windowModel) {
    let t = this._rendererItemsByWindow.get(windowModel) ?? null;
    if (t == null) {
      t = this.registerRenderable(windowModel);
    }
    return t;
  }
  registerRenderable(windowModel) {
    let t = this._rendererItemsByWindow.get(windowModel) ?? null;
    if (t == null) {
      t = new WindowRendererItem(this._skinContainer);
      this._rendererItemsByWindow.set(windowModel, t);
      t.invalidate(windowModel, WindowRedrawFlag.STATE);
    }
    if (!windowModel.hasEventListener(WindowDisposeEvent.WINDOW_EVENT_DISPOSE)) {
      windowModel.addEventListener(WindowDisposeEvent.WINDOW_EVENT_DISPOSE, this.windowDisposedCallback);
    }
    return t;
  }
  removeRenderable(windowModel) {
    windowModel.removeEventListener(WindowDisposeEvent.WINDOW_EVENT_DISPOSE, this.windowDisposedCallback);
    let t = this._rendererItemsByWindow.get(windowModel);
    if (t != null) {
      t.dispose();
      this._rendererItemsByWindow.delete(windowModel);
    }
  }
  windowDisposedCallback = __name((...e) => {
    let [t] = e;
    if (t instanceof WindowDisposeEvent && t.window != null) {
      this.removeRenderable(t.window);
    }
  }, "windowDisposedCallback");
  getDrawBufferForRenderable(windowModel) {
    let t = this._rendererItemsByWindow.get(windowModel) ?? null;
    if (t == null) {
      let flashRectangle = new FlashRectangle(0, 0, windowModel.renderingWidth, windowModel.renderingHeight);
      let trackedBitmapData = new TrackedBitmapData(this, windowModel.renderingWidth, windowModel.renderingHeight);
      t = this.registerRenderable(windowModel);
      t.invalidate(windowModel, WindowRedrawFlag.REDRAW);
      t.render(
        windowModel,
        WindowRenderer.POINT_ZERO,
        flashRectangle,
        windowModel.renderingRectangle,
        trackedBitmapData,
      );
      trackedBitmapData.dispose();
    }
    return t?.buffer ?? null;
  }
  render() {
    for (; this._renderQueueWindows.length > 0 && this._renderQueueRegions.length > 0;) {
      let e = this._renderQueueWindows.pop();
      let t = this._renderQueueRegions.pop();
      if (e == null || t == null || e.disposed) continue;
      let windowRendererItem = this.getWindowRendererItem(e);
      let a = e.fetchDrawBuffer();
      let s = a;
      try {
        s?.lock();
        for (let o of t) {
          this._windowRenderingRect.x = e.renderingX;
          this._windowRenderingRect.y = e.renderingY;
          this._windowRenderingRect.width = e.renderingWidth;
          this._windowRenderingRect.height = e.renderingHeight;
          let d = this.renderWindowBranch(e, o, this._windowRenderingRect, a);
          if (d !== s) {
            d?.lock();
            s?.unlock();
            s = d;
          }
          a = d;
        }
      } finally {
        s?.unlock();
        windowRendererItem.clearCascadePending();
      }
    }
  }
  renderWindowBranch(windowModel, t, r, bitmapData) {
    let s = windowModel.getGraphicContext(false);
    if (s != null && ((s.visible = windowModel.visible), s instanceof GraphicContext)) {
      let displayObject = s.getDisplayObject();
      if (displayObject instanceof Bitmap) {
        displayObject.visible = !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
      }
    }
    if (!windowModel.visible) {
      if (s instanceof GraphicContext) {
        s.updateDropShadow();
      }
      return bitmapData;
    }
    this._drawLocation.x = windowModel.renderingX;
    this._drawLocation.y = windowModel.renderingY;
    if (!WindowRenderer.getDrawLocationAndClipRegion(windowModel, t, this._drawLocation, this._clipRegion)) {
      if (
        !windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) &&
        windowModel.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)
      ) {
        if (s == null) {
          s = windowModel.getGraphicContext(true);
        }
        s.setDrawRegion(windowModel.renderingRectangle, false, this._clipRegion);
        s.visible = false;
      }
      return bitmapData;
    }
    if (windowModel.clipping) {
      r = r.intersection(windowModel.renderingRectangle);
    }
    r.offset(-windowModel.x, -windowModel.y);
    bitmapData = this.getWindowRendererItem(windowModel).render(
      windowModel,
      this._drawLocation,
      this._clipRegion,
      r,
      bitmapData,
    );
    let o = windowModel;
    if (o.children == null) {
      if (s instanceof GraphicContext) {
        s.updateDropShadow();
      }
      r.offset(windowModel.renderingX, windowModel.renderingY);
      return bitmapData;
    }
    let d = windowModel.clipping ? t.clone() : t;
    if (windowModel.clipping) {
      if (d.x < 0) {
        d.width += d.x;
        d.x = 0;
      }
      if (d.y < 0) {
        d.height += d.y;
        d.y = 0;
      }
      if (d.width > windowModel.width) {
        d.width = windowModel.renderingWidth;
      }
      if (d.height > windowModel.height) {
        d.height = windowModel.renderingHeight;
      }
    }
    for (let c of o.children)
      if (
        ((WindowRenderer.RECT.x = c.x),
        (WindowRenderer.RECT.y = c.y),
        (WindowRenderer.RECT.width = c.width),
        (WindowRenderer.RECT.height = c.height),
        WindowRenderer.RECT.intersects(d))
      ) {
        if (c.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
          d.offset(-c.x, -c.y);
          bitmapData = this.renderWindowBranch(c, d, r, bitmapData);
          d.offset(c.x, c.y);
        } else if (c.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)) {
          d.offset(-c.x, -c.y);
          this.renderWindowBranch(c, d, r, c.fetchDrawBuffer());
          d.offset(c.x, c.y);
        } else if (c.visible) {
          let f = c;
          if (f.hasGraphicsContext()) {
            let l = this._rendererItemsByWindow.get(c) ?? null;
            if (l == null || l.needsRedraw(c)) {
              this.renderWindowBranch(
                c,
                new FlashRectangle(0, 0, c.renderingWidth, c.renderingHeight),
                r,
                c.fetchDrawBuffer(),
              );
            } else {
              f.getGraphicContext(true).visible = true;
            }
          }
        }
      } else if (!WindowRenderer.RECT.intersects(r)) {
        let f = c;
        if (f.hasGraphicsContext()) {
          f.getGraphicContext(true).visible = false;
        }
      }
    if (s instanceof GraphicContext) {
      s.updateDropShadow();
    }
    r.offset(windowModel.renderingX, windowModel.renderingY);
    return bitmapData;
  }
  static getDrawLocationAndClipRegion(windowModel, t, r, a) {
    let s = true;
    a.x = 0;
    a.y = 0;
    a.width = windowModel.renderingWidth;
    a.height = windowModel.renderingHeight;
    if (windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      if (windowModel.parent != null) {
        s = WindowRenderer.childRectToClippedDrawRegion(windowModel.parent, r, a);
      } else {
        r.x = 0;
        r.y = 0;
      }
    } else {
      if (windowModel.parent != null && windowModel.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)) {
        s = WindowRenderer.childRectToClippedDrawRegion(windowModel.parent, r, a);
        r.x = a.x;
        r.y = a.y;
      } else {
        r.x = 0;
        r.y = 0;
      }
    }
    if (t.x > a.x) {
      let o = t.x - a.x;
      r.x += o;
      a.x += o;
      a.width -= o;
    }
    if (t.y > a.y) {
      let o = t.y - a.y;
      r.y += o;
      a.y += o;
      a.height -= o;
    }
    if (t.right < a.right) {
      a.width -= a.right - t.right;
    }
    if (t.bottom < a.bottom) {
      a.height -= a.bottom - t.bottom;
    }
    return s && a.width > 0 && a.height > 0;
  }
  static childRectToClippedDrawRegion(windowModel, t, r) {
    if (windowModel.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      let renderingX = windowModel.renderingX;
      let renderingY = windowModel.renderingY;
      t.offset(renderingX, renderingY);
      if (windowModel.clipping) {
        if (t.x < renderingX) {
          let o = renderingX - t.x;
          r.x += o;
          r.width -= o;
          t.x = renderingX;
        }
        if (t.x < 0) {
          r.x -= t.x;
          r.width += t.x;
          t.x = 0;
        }
        if (t.y < renderingY) {
          let o = renderingY - t.y;
          r.y += o;
          r.height -= o;
          t.y = renderingY;
        }
        if (t.y < 0) {
          r.y -= t.y;
          r.height += t.y;
          t.y = 0;
        }
        if (t.x + r.width > renderingX + windowModel.renderingWidth) {
          r.width -= t.x + r.width - (renderingX + windowModel.renderingWidth);
        }
        if (t.y + r.height > renderingY + windowModel.renderingHeight) {
          r.height -= t.y + r.height - (renderingY + windowModel.renderingHeight);
        }
      }
      if (windowModel.parent != null) {
        WindowRenderer.childRectToClippedDrawRegion(windowModel.parent, t, r);
      }
    } else if (windowModel.clipping) {
      if (t.x < 0) {
        let a = t.x;
        r.x -= a;
        r.width += a;
        t.x = 0;
      }
      if (t.y < 0) {
        let a = t.y;
        r.y -= a;
        r.height += a;
        t.y = 0;
      }
    }
    return r.width > 0 && r.height > 0;
  }
};
