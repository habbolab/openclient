var BitmapSkinParser = class BitmapSkinParser {
  static {
    __name(this, "BitmapSkinParser");
  }
  static WINDOW_STATE_DEFAULT = "default";
  static WINDOW_STATE_ACTIVE = "active";
  static WINDOW_STATE_FOCUSED = "focused";
  static WINDOW_STATE_HOVERING = "hovering";
  static WINDOW_STATE_SELECTED = "selected";
  static WINDOW_STATE_PRESSED = "pressed";
  static WINDOW_STATE_DISABLED = "disabled";
  static WINDOW_STATE_LOCKED = "locked";
  static parseSkinDescription(e, t, r, a, s) {
    let o = this.coerceToDomElement(e);
    if (o == null) return;
    let d = this.parseVariables(this.getFirstChildElement(o, "variables"));
    let c = new Map();
    let f = new Map();
    let l = this.getFirstChildElement(o, "templates");
    if (l != null) {
      this.parseSkinTemplateList(r, l, c, d, s);
    }
    let b = this.getFirstChildElement(o, "layouts");
    if (b != null) {
      if (a == null) this.parseSkinLayoutList(r, b, f, d);
      else
        for (let u of this.getChildren(b, "layout"))
          if (this.resolveSkinVariable(this.getAttribute(u, "name"), d) === a) {
            this.parseSkinLayout(r, u, f, d);
            break;
          }
    }
    let _ = this.findStatesElement(o, t);
    if (_ != null) {
      if (a == null) {
        this.parseSkinRenderStateList(r, _, f, d);
        return;
      }
      for (let u of this.getChildren(_, "state"))
        if (this.resolveSkinVariable(this.getAttribute(u, "layout"), d) === a) {
          this.parseSkinRenderState(r, u, f, d);
        }
    }
  }
  static parseSkinLayout(e, t, r, a) {
    let s = this.resolveSkinVariable(this.getAttribute(t, "name"), a);
    let o = this.getAttribute(t, "transparent") === "true";
    let d = this.getAttribute(t, "blendMode");
    let c = new SkinLayout(s, o, d);
    let f = this.getFirstChildElement(t, "entities");
    if (f != null) {
      this.parseSkinLayoutEntityList(c, this.getChildren(f, "entity"), a);
    }
    r.set(s, c);
    e.addLayout(c);
  }
  static parseSkinLayoutList(e, t, r, a) {
    for (let s of this.getChildren(t, "layout")) this.parseSkinLayout(e, s, r, a);
  }
  static parseSkinLayoutEntity(e, t) {
    let r = Number(this.getAttribute(e, "id") || 0);
    let a = this.getAttribute(e, "name");
    let s = new SkinLayoutEntity(r, a);
    let o = this.getAttribute(e, "colorize");
    s.colorize = o === "" ? true : o === "true";
    let d = this.resolveSkinVariable(this.getAttribute(e, "colorizeMethod"), t);
    s.colorizeMethod = d === "" ? SkinLayoutEntity.COLORIZE_METHOD_MULTIPLY : d;
    let c = this.resolveSkinVariable(this.getAttribute(e, "shade"), t);
    s.shade = c === "" ? 0 : Number(c);
    let f = this.readResolvedElementText(this.getFirstChildElement(e, "color"), t);
    s.color = f == null ? 0 : Number(f);
    let l = this.readResolvedElementText(this.getFirstChildElement(e, "blend"), t);
    s.blend = l == null ? 4294967295 : Number(l);
    let b = this.getFirstChildElement(e, "scale");
    if (b != null) {
      s.scaleH = this.getScaleTypeByName(this.resolveSkinVariable(this.getAttribute(b, "horizontal").toLowerCase(), t));
      s.scaleV = this.getScaleTypeByName(this.resolveSkinVariable(this.getAttribute(b, "vertical").toLowerCase(), t));
    }
    let _ = this.getRegionRectangleElement(e);
    if (_ != null) {
      s.region = new FlashRectangle(
        Number(this.resolveSkinVariable(this.getAttribute(_, "x"), t) || 0),
        Number(this.resolveSkinVariable(this.getAttribute(_, "y"), t) || 0),
        Number(this.resolveSkinVariable(this.getAttribute(_, "width"), t) || 0),
        Number(this.resolveSkinVariable(this.getAttribute(_, "height"), t) || 0),
      );
    }
    return s;
  }
  static parseSkinLayoutEntityList(e, t, r) {
    for (let a of t) e.addChild(this.parseSkinLayoutEntity(a, r));
  }
  static parseSkinTemplateList(e, t, r, a, s) {
    for (let o of this.getChildren(t, "template")) {
      let d = this.resolveSkinVariable(this.getAttribute(o, "name"), a);
      let c = this.resolveSkinVariable(this.getAttribute(o, "asset"), a);
      let f = s.getAssetByName(c);
      if (f == null) {
        c.length > 0;
      }
      let l = new BitmapSkinTemplate(d, f);
      let b = this.getFirstChildElement(o, "entities");
      if (b != null) {
        this.parseSkinTemplateEntityList(l, this.getChildren(b, "entity"), a);
      }
      r.set(d, l);
      e.addTemplate(l);
    }
  }
  static parseSkinTemplateEntityList(e, t, r) {
    for (let a of t) {
      let s = this.resolveSkinVariable(this.getAttribute(a, "name"), r);
      let o = this.resolveSkinVariable(this.getAttribute(a, "type"), r);
      let d = Number(this.resolveSkinVariable(this.getAttribute(a, "id"), r) || 0);
      let c = this.getRegionRectangleElement(a);
      let f =
        c == null
          ? new FlashRectangle()
          : new FlashRectangle(
              Number(this.resolveSkinVariable(this.getAttribute(c, "x"), r) || 0),
              Number(this.resolveSkinVariable(this.getAttribute(c, "y"), r) || 0),
              Number(this.resolveSkinVariable(this.getAttribute(c, "width"), r) || 0),
              Number(this.resolveSkinVariable(this.getAttribute(c, "height"), r) || 0),
            );
      e.addChild(new BitmapSkinTemplateEntity(s, o, d, f));
    }
  }
  static parseSkinRenderState(e, t, r, a) {
    let s = this.resolveSkinVariable(this.getAttribute(t, "name"), a);
    let o = this.resolveSkinVariable(this.getAttribute(t, "layout"), a);
    let d = this.resolveSkinVariable(this.getAttribute(t, "template"), a);
    if ((r.get(o) ?? null) == null) throw new Error(`State ${s} has invalid layout reference ${o}!`);
    let f = this.getStateFlagByName(s);
    e.registerLayoutForRenderState(f, o);
    e.registerTemplateForRenderState(f, d);
  }
  static parseSkinRenderStateList(e, t, r, a) {
    for (let s of this.getChildren(t, "state")) this.parseSkinRenderState(e, s, r, a);
  }
  static parseVariables(e) {
    let t = new Map();
    if (e == null) return t;
    let r = this.getChildren(e, "variable");
    if (r.length === 0) return t;
    let a = new HabboMap();
    XMLVariableParser.parseVariableList(r, a);
    for (let s of a.getKeys()) {
      let o = a.getValue(s);
      t.set(s, o);
    }
    return t;
  }
  static findStatesElement(e, t) {
    let r = this.coerceToDomElement(t);
    if (r != null && r.tagName === "states") return r;
    if (r != null) {
      let a = this.getFirstChildElement(r, "states");
      if (a != null) return a;
    }
    return this.getFirstChildElement(e, "states");
  }
  static getStateFlagByName(e) {
    switch (e) {
      case BitmapSkinParser.WINDOW_STATE_ACTIVE:
        return WindowState.WINDOW_STATE_ACTIVE;
      case BitmapSkinParser.WINDOW_STATE_DEFAULT:
        return WindowState.WINDOW_STATE_DEFAULT;
      case BitmapSkinParser.WINDOW_STATE_FOCUSED:
        return WindowState.WINDOW_STATE_FOCUSED;
      case BitmapSkinParser.WINDOW_STATE_DISABLED:
        return WindowState.WINDOW_STATE_DISABLED;
      case BitmapSkinParser.WINDOW_STATE_HOVERING:
        return WindowState.WINDOW_STATE_HOVERING;
      case BitmapSkinParser.WINDOW_STATE_PRESSED:
        return WindowState.WINDOW_STATE_PRESSED;
      case BitmapSkinParser.WINDOW_STATE_SELECTED:
        return WindowState.WINDOW_STATE_SELECTED;
      case BitmapSkinParser.WINDOW_STATE_LOCKED:
        return WindowState.WINDOW_STATE_LOCKED;
      default:
        throw new Error(`Unknown window state: "${e}"!`);
    }
  }
  static getScaleTypeByName(e) {
    switch (e) {
      case "move":
        return SkinLayoutEntity.SCALE_TYPE_MOVE;
      case "strech":
        return SkinLayoutEntity.SCALE_TYPE_STRECH;
      case "tiled":
        return SkinLayoutEntity.SCALE_TYPE_TILED;
      case "center":
        return SkinLayoutEntity.SCALE_TYPE_CENTER;
      case "fixed":
      default:
        return SkinLayoutEntity.SCALE_TYPE_FIXED;
    }
  }
  static resolveSkinVariable(e, t) {
    return e.startsWith("$") ? String(t.get(e.slice(1)) ?? "") : e;
  }
  static readResolvedElementText(e, t) {
    if (e == null) return null;
    let r = e.textContent?.trim() ?? "";
    return r.length === 0 ? null : this.resolveSkinVariable(r, t);
  }
  static getAttribute(e, t) {
    return e.getAttribute(t) ?? "";
  }
  static getChildren(e, t) {
    return Array.from(e.children).filter((r) => r.tagName === t);
  }
  static getFirstChildElement(e, t) {
    return this.getChildren(e, t)[0] ?? null;
  }
  static getRegionRectangleElement(e) {
    let t = this.getFirstChildElement(e, "region");
    return t == null ? null : this.getFirstChildElement(t, "Rectangle");
  }
  static coerceToDomElement(e) {
    return e instanceof XML
      ? e.toDomElement()
      : e instanceof XMLList
        ? e.toDomElements()[0]
        : e instanceof Element
          ? e
          : e instanceof Document
            ? e.documentElement
            : typeof e == "string"
              ? new DOMParser().parseFromString(e, "text/xml").documentElement
              : Array.isArray(e)
                ? e.find((r) => r instanceof Element)
                : e != null && typeof e == "object" && "length" in e
                  ? Array.from(e).find((r) => r instanceof Element)
                  : null;
  }
};
