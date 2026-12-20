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
    let map = new Map();
    let map2 = new Map();
    let firstChildElement = this.getFirstChildElement(o, "templates");
    if (firstChildElement != null) {
      this.parseSkinTemplateList(r, firstChildElement, map, d, s);
    }
    let firstChildElement2 = this.getFirstChildElement(o, "layouts");
    if (firstChildElement2 != null) {
      if (a == null) this.parseSkinLayoutList(r, firstChildElement2, map2, d);
      else
        for (let u of this.getChildren(firstChildElement2, "layout"))
          if (this.resolveSkinVariable(this.getAttribute(u, "name"), d) === a) {
            this.parseSkinLayout(r, u, map2, d);
            break;
          }
    }
    let statesElement = this.findStatesElement(o, t);
    if (statesElement != null) {
      if (a == null) {
        this.parseSkinRenderStateList(r, statesElement, map2, d);
        return;
      }
      for (let u of this.getChildren(statesElement, "state"))
        if (this.resolveSkinVariable(this.getAttribute(u, "layout"), d) === a) {
          this.parseSkinRenderState(r, u, map2, d);
        }
    }
  }
  static parseSkinLayout(e, t, r, a) {
    let s = this.resolveSkinVariable(this.getAttribute(t, "name"), a);
    let o = this.getAttribute(t, "transparent") === "true";
    let attribute = this.getAttribute(t, "blendMode");
    let skinLayout = new SkinLayout(s, o, attribute);
    let firstChildElement = this.getFirstChildElement(t, "entities");
    if (firstChildElement != null) {
      this.parseSkinLayoutEntityList(skinLayout, this.getChildren(firstChildElement, "entity"), a);
    }
    r.set(s, skinLayout);
    e.addLayout(skinLayout);
  }
  static parseSkinLayoutList(e, t, r, a) {
    for (let s of this.getChildren(t, "layout")) this.parseSkinLayout(e, s, r, a);
  }
  static parseSkinLayoutEntity(e, t) {
    let r = Number(this.getAttribute(e, "id") || 0);
    let attribute = this.getAttribute(e, "name");
    let skinLayoutEntity = new SkinLayoutEntity(r, attribute);
    let attribute2 = this.getAttribute(e, "colorize");
    skinLayoutEntity.colorize = attribute2 === "" ? true : attribute2 === "true";
    let d = this.resolveSkinVariable(this.getAttribute(e, "colorizeMethod"), t);
    skinLayoutEntity.colorizeMethod = d === "" ? SkinLayoutEntity.COLORIZE_METHOD_MULTIPLY : d;
    let c = this.resolveSkinVariable(this.getAttribute(e, "shade"), t);
    skinLayoutEntity.shade = c === "" ? 0 : Number(c);
    let f = this.readResolvedElementText(this.getFirstChildElement(e, "color"), t);
    skinLayoutEntity.color = f == null ? 0 : Number(f);
    let l = this.readResolvedElementText(this.getFirstChildElement(e, "blend"), t);
    skinLayoutEntity.blend = l == null ? 4294967295 : Number(l);
    let firstChildElement = this.getFirstChildElement(e, "scale");
    if (firstChildElement != null) {
      skinLayoutEntity.scaleH = this.getScaleTypeByName(
        this.resolveSkinVariable(this.getAttribute(firstChildElement, "horizontal").toLowerCase(), t),
      );
      skinLayoutEntity.scaleV = this.getScaleTypeByName(
        this.resolveSkinVariable(this.getAttribute(firstChildElement, "vertical").toLowerCase(), t),
      );
    }
    let regionRectangleElement = this.getRegionRectangleElement(e);
    if (regionRectangleElement != null) {
      skinLayoutEntity.region = new FlashRectangle(
        Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "x"), t) || 0),
        Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "y"), t) || 0),
        Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "width"), t) || 0),
        Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "height"), t) || 0),
      );
    }
    return skinLayoutEntity;
  }
  static parseSkinLayoutEntityList(e, t, r) {
    for (let a of t) e.addChild(this.parseSkinLayoutEntity(a, r));
  }
  static parseSkinTemplateList(e, t, r, a, s) {
    for (let o of this.getChildren(t, "template")) {
      let d = this.resolveSkinVariable(this.getAttribute(o, "name"), a);
      let c = this.resolveSkinVariable(this.getAttribute(o, "asset"), a);
      let assetByName = s.getAssetByName(c);
      if (assetByName == null) {
        c.length > 0;
      }
      let bitmapSkinTemplate = new BitmapSkinTemplate(d, assetByName);
      let firstChildElement = this.getFirstChildElement(o, "entities");
      if (firstChildElement != null) {
        this.parseSkinTemplateEntityList(bitmapSkinTemplate, this.getChildren(firstChildElement, "entity"), a);
      }
      r.set(d, bitmapSkinTemplate);
      e.addTemplate(bitmapSkinTemplate);
    }
  }
  static parseSkinTemplateEntityList(e, t, r) {
    for (let a of t) {
      let s = this.resolveSkinVariable(this.getAttribute(a, "name"), r);
      let o = this.resolveSkinVariable(this.getAttribute(a, "type"), r);
      let d = Number(this.resolveSkinVariable(this.getAttribute(a, "id"), r) || 0);
      let regionRectangleElement = this.getRegionRectangleElement(a);
      let f =
        regionRectangleElement == null
          ? new FlashRectangle()
          : new FlashRectangle(
              Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "x"), r) || 0),
              Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "y"), r) || 0),
              Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "width"), r) || 0),
              Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "height"), r) || 0),
            );
      e.addChild(new BitmapSkinTemplateEntity(s, o, d, f));
    }
  }
  static parseSkinRenderState(e, t, r, a) {
    let s = this.resolveSkinVariable(this.getAttribute(t, "name"), a);
    let o = this.resolveSkinVariable(this.getAttribute(t, "layout"), a);
    let d = this.resolveSkinVariable(this.getAttribute(t, "template"), a);
    if ((r.get(o) ?? null) == null) throw new Error(`State ${s} has invalid layout reference ${o}!`);
    let stateFlagByName = this.getStateFlagByName(s);
    e.registerLayoutForRenderState(stateFlagByName, o);
    e.registerTemplateForRenderState(stateFlagByName, d);
  }
  static parseSkinRenderStateList(e, t, r, a) {
    for (let s of this.getChildren(t, "state")) this.parseSkinRenderState(e, s, r, a);
  }
  static parseVariables(e) {
    let map = new Map();
    if (e == null) return map;
    let children = this.getChildren(e, "variable");
    if (children.length === 0) return map;
    let habboMap = new HabboMap();
    XMLVariableParser.parseVariableList(children, habboMap);
    for (let s of habboMap.getKeys()) {
      let value = habboMap.getValue(s);
      map.set(s, value);
    }
    return map;
  }
  static findStatesElement(e, t) {
    let r = this.coerceToDomElement(t);
    if (r != null && r.tagName === "states") return r;
    if (r != null) {
      let firstChildElement = this.getFirstChildElement(r, "states");
      if (firstChildElement != null) return firstChildElement;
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
    let firstChildElement = this.getFirstChildElement(e, "region");
    return firstChildElement == null ? null : this.getFirstChildElement(firstChildElement, "Rectangle");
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
