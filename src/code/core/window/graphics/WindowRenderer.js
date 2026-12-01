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
  set debug(e) {
    this._debug = e;
  }
  get debug() {
    return this._debug;
  }
  constructor(e) {
    this._skinContainer = e;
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
  purge(e = null, t = true) {
    if (e != null) {
      if (!e.visible || !t) {
        let s = this._rendererItemsByWindow.get(e);
        if (s != null) {
          s.dispose();
          this._rendererItemsByWindow.delete(e);
        }
        t = false;
      }
      let a = e;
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
  addToRenderQueue(e, t, r) {
    if (t == null) {
      this._dirtyRegion.x = 0;
      this._dirtyRegion.y = 0;
      this._dirtyRegion.width = e.renderingWidth;
      this._dirtyRegion.height = e.renderingHeight;
    } else {
      if (t.isEmpty()) return;
      this._dirtyRegion.x = Math.floor(t.x);
      this._dirtyRegion.y = Math.floor(t.y);
      this._dirtyRegion.width = Math.ceil(t.right) - this._dirtyRegion.x;
      this._dirtyRegion.height = Math.ceil(t.bottom) - this._dirtyRegion.y;
    }
    if (this._dirtyRegion.isEmpty() || !this.getWindowRendererItem(e).invalidate(e, r)) return;
    if (
      e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) ||
      e.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)
    ) {
      let s = e.context.getDesktopWindow();
      for (;;) {
        let o = e.parent;
        if (o == null) return;
        if (o === s) break;
        if (!o.visible) return;
        let d = o.renderingWidth;
        let c = o.renderingHeight;
        this._dirtyRegion.offset(e.renderingX, e.renderingY);
        if (o.clipping) {
          if (
            this._dirtyRegion.x > d ||
            this._dirtyRegion.y > c ||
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
          if (this._dirtyRegion.right > d) {
            this._dirtyRegion.right = d;
          }
          if (this._dirtyRegion.bottom > c) {
            this._dirtyRegion.bottom = c;
          }
        }
        if (this._dirtyRegion.isEmpty()) return;
        e = o;
        if (
          !e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) &&
          !e.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)
        )
          break;
      }
    }
    this.getWindowRendererItem(e).invalidate(e, WindowRedrawFlag.CASCADE);
    let a = this._renderQueueWindows.indexOf(e);
    if (a >= 0) {
      let s = this._renderQueueRegions[a] ?? [];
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
    this._renderQueueWindows.push(e);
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
    let r = e.getDesktopWindow();
    let a = r.numChildren;
    for (; a-- > 0;) {
      let s = r.getChildAt(a);
      if (s != null) {
        this.addToRenderQueue(s, null, WindowRedrawFlag.REDRAW);
      }
    }
  }
  getWindowRendererItem(e) {
    let t = this._rendererItemsByWindow.get(e) ?? null;
    if (t == null) {
      t = this.registerRenderable(e);
    }
    return t;
  }
  registerRenderable(e) {
    let t = this._rendererItemsByWindow.get(e) ?? null;
    if (t == null) {
      t = new WindowRendererItem(this._skinContainer);
      this._rendererItemsByWindow.set(e, t);
      t.invalidate(e, WindowRedrawFlag.STATE);
    }
    if (!e.hasEventListener(WindowDisposeEvent.WINDOW_EVENT_DISPOSE)) {
      e.addEventListener(WindowDisposeEvent.WINDOW_EVENT_DISPOSE, this.windowDisposedCallback);
    }
    return t;
  }
  removeRenderable(e) {
    e.removeEventListener(WindowDisposeEvent.WINDOW_EVENT_DISPOSE, this.windowDisposedCallback);
    let t = this._rendererItemsByWindow.get(e);
    if (t != null) {
      t.dispose();
      this._rendererItemsByWindow.delete(e);
    }
  }
  windowDisposedCallback = __name((...e) => {
    let [t] = e;
    if (t instanceof WindowDisposeEvent && t.window != null) {
      this.removeRenderable(t.window);
    }
  }, "windowDisposedCallback");
  getDrawBufferForRenderable(e) {
    let t = this._rendererItemsByWindow.get(e) ?? null;
    if (t == null) {
      let r = new FlashRectangle(0, 0, e.renderingWidth, e.renderingHeight);
      let a = new TrackedBitmapData(this, e.renderingWidth, e.renderingHeight);
      t = this.registerRenderable(e);
      t.invalidate(e, WindowRedrawFlag.REDRAW);
      t.render(e, WindowRenderer.POINT_ZERO, r, e.renderingRectangle, a);
      a.dispose();
    }
    return t?.buffer ?? null;
  }
  render() {
    for (; this._renderQueueWindows.length > 0 && this._renderQueueRegions.length > 0;) {
      let e = this._renderQueueWindows.pop();
      let t = this._renderQueueRegions.pop();
      if (e == null || t == null || e.disposed) continue;
      let r = this.getWindowRendererItem(e);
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
        r.clearCascadePending();
      }
    }
  }
  renderWindowBranch(e, t, r, a) {
    let s = e.getGraphicContext(false);
    if (s != null && ((s.visible = e.visible), s instanceof GraphicContext)) {
      let c = s.getDisplayObject();
      if (c instanceof Bitmap) {
        c.visible = !e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
      }
    }
    if (!e.visible) {
      if (s instanceof GraphicContext) {
        s.updateDropShadow();
      }
      return a;
    }
    this._drawLocation.x = e.renderingX;
    this._drawLocation.y = e.renderingY;
    if (!WindowRenderer.getDrawLocationAndClipRegion(e, t, this._drawLocation, this._clipRegion)) {
      if (
        !e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) &&
        e.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)
      ) {
        if (s == null) {
          s = e.getGraphicContext(true);
        }
        s.setDrawRegion(e.renderingRectangle, false, this._clipRegion);
        s.visible = false;
      }
      return a;
    }
    if (e.clipping) {
      r = r.intersection(e.renderingRectangle);
    }
    r.offset(-e.x, -e.y);
    a = this.getWindowRendererItem(e).render(e, this._drawLocation, this._clipRegion, r, a);
    let o = e;
    if (o.children == null) {
      if (s instanceof GraphicContext) {
        s.updateDropShadow();
      }
      r.offset(e.renderingX, e.renderingY);
      return a;
    }
    let d = e.clipping ? t.clone() : t;
    if (e.clipping) {
      if (d.x < 0) {
        d.width += d.x;
        d.x = 0;
      }
      if (d.y < 0) {
        d.height += d.y;
        d.y = 0;
      }
      if (d.width > e.width) {
        d.width = e.renderingWidth;
      }
      if (d.height > e.height) {
        d.height = e.renderingHeight;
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
          a = this.renderWindowBranch(c, d, r, a);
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
    r.offset(e.renderingX, e.renderingY);
    return a;
  }
  static getDrawLocationAndClipRegion(e, t, r, a) {
    let s = true;
    a.x = 0;
    a.y = 0;
    a.width = e.renderingWidth;
    a.height = e.renderingHeight;
    if (e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      if (e.parent != null) {
        s = WindowRenderer.childRectToClippedDrawRegion(e.parent, r, a);
      } else {
        r.x = 0;
        r.y = 0;
      }
    } else {
      if (e.parent != null && e.testParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING)) {
        s = WindowRenderer.childRectToClippedDrawRegion(e.parent, r, a);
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
  static childRectToClippedDrawRegion(e, t, r) {
    if (e.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      let a = e.renderingX;
      let s = e.renderingY;
      t.offset(a, s);
      if (e.clipping) {
        if (t.x < a) {
          let o = a - t.x;
          r.x += o;
          r.width -= o;
          t.x = a;
        }
        if (t.x < 0) {
          r.x -= t.x;
          r.width += t.x;
          t.x = 0;
        }
        if (t.y < s) {
          let o = s - t.y;
          r.y += o;
          r.height -= o;
          t.y = s;
        }
        if (t.y < 0) {
          r.y -= t.y;
          r.height += t.y;
          t.y = 0;
        }
        if (t.x + r.width > a + e.renderingWidth) {
          r.width -= t.x + r.width - (a + e.renderingWidth);
        }
        if (t.y + r.height > s + e.renderingHeight) {
          r.height -= t.y + r.height - (s + e.renderingHeight);
        }
      }
      if (e.parent != null) {
        WindowRenderer.childRectToClippedDrawRegion(e.parent, t, r);
      }
    } else if (e.clipping) {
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
