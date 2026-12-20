var WindowParser = class WindowParser {
  static {
    __name(this, "WindowParser");
  }
  static ELEMENT_TAG_EXCLUDE = "_EXCLUDE";
  static ELEMENT_TAG_INCLUDE = "_INCLUDE";
  static ELEMENT_TAG_TEMP = "_TEMP";
  static LAYOUT = "layout";
  static WINDOW = "window";
  static VARIABLES = "variables";
  static FILTERS = "filters";
  static NAME = "name";
  static STYLE = "style";
  static DYNAMIC_STYLE = "dynamic_style";
  static PARAMS = "params";
  static TAGS = "tags";
  static X = "x";
  static Y = "y";
  static WIDTH = "width";
  static HEIGHT = "height";
  static VISIBLE = "visible";
  static CAPTION = "caption";
  static ID = "id";
  static BACKGROUND = "background";
  static BLEND = "blend";
  static CLIPPING = "clipping";
  static COLOR = "color";
  static THRESHOLD = "treshold";
  static CHILDREN = "children";
  static WIDTH_MIN = "width_min";
  static WIDTH_MAX = "width_max";
  static HEIGHT_MIN = "height_min";
  static HEIGHT_MAX = "height_max";
  static TRUE = "true";
  static ZERO = "0";
  static VAR = "$";
  static COMMA = ",";
  static EMPTY = "";
  static TRIM_START_REGEXP = /^(\s|\n|\r|\t|\v)*/m;
  static TRIM_END_REGEXP = /(\s|\n|\r|\t|\v)*$/;
  _typeCodesByName;
  _typeNamesByCode;
  _paramCodesByName;
  _paramNamesByCode;
  _parsedLayoutCache;
  _context;
  _childElementsCache = new WeakMap();
  _childrenByTagCache = new WeakMap();
  _attributeCache = new WeakMap();
  _propertyArrayCache = new WeakMap();
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  constructor(context) {
    this._context = context;
    this._typeCodesByName = {};
    this._typeNamesByCode = {};
    TypeCodeTable.fillTables(this._typeCodesByName, this._typeNamesByCode);
    this._paramCodesByName = {};
    this._paramNamesByCode = {};
    ParamCodeTable.fillTables(this._paramCodesByName, this._paramNamesByCode);
    this._parsedLayoutCache = new HabboMap();
  }
  dispose() {
    if (!this._disposed) {
      for (let e of Object.keys(this._typeCodesByName)) delete this._typeCodesByName[e];
      for (let e of Object.keys(this._typeNamesByCode)) delete this._typeNamesByCode[Number(e)];
      for (let e of Object.keys(this._paramCodesByName)) delete this._paramCodesByName[e];
      for (let e of Object.keys(this._paramNamesByCode)) delete this._paramNamesByCode[Number(e)];
      this._parsedLayoutCache.dispose();
      this._context = null;
      this._disposed = true;
    }
  }
  parseAndConstruct(e, windowModel, map) {
    let a = e.toDomElement();
    if (a == null) return null;
    let s = null;
    let o = a;
    if (getXmlNodeName(o) === WindowParser.LAYOUT) {
      if (e.child(WindowParser.VARIABLES).length() > 0) {
        let b = this.firstChildByTag(o, WindowParser.VARIABLES);
        let _ = b != null ? this.firstChildElement(b) : null;
        let u = _ != null ? new XMLList(this.childElements(_).map((p) => new XML(p))) : xmlFactory().children();
        if (u.length() > 0) {
          if (map == null) {
            map = new HabboMap();
          }
          XMLVariableParser.parseVariableList(u, map);
        }
      }
      let c = this.firstChildByTag(o, WindowParser.FILTERS);
      let f = c != null ? this.childElements(c) : [];
      if (f.length > 0) {
        let b = [];
        for (let _ of f) {
          let u = this.buildBitmapFilter(_);
          if (u != null) {
            b.push(u);
          }
        }
        if (windowModel != null) {
          windowModel.filters = b;
        }
      }
      let l = this.childrenByTag(o, WindowParser.WINDOW);
      switch (l.length) {
        case 0:
          return null;
        case 1:
          o = l[0] ?? o;
          break;
        default:
          for (let b of l) s = this.parseSingleWindowEntity(b, windowModel, map);
          return s;
      }
    }
    if (getXmlNodeName(o) === WindowParser.WINDOW) {
      let d = this.childElements(o);
      if (d.length > 1) {
        for (let c of d) s = this.parseSingleWindowEntity(c, windowModel, map);
        return s;
      }
      o = d[0] ?? o;
    }
    return this.parseSingleWindowEntity(o, windowModel, map);
  }
  parseSingleWindowXml(e, t, r) {
    let a = e.toDomElement();
    return a == null ? null : this.parseSingleWindowEntity(a, t, r);
  }
  parseSingleWindowEntity(e, windowController, map) {
    if (this._context == null) return null;
    let a = WindowParser.EMPTY;
    let s = true;
    let o = true;
    let d = "0x00ffffff";
    let c = 1;
    let f = false;
    let l = 10;
    let b = windowController != null ? windowController.style : 0;
    let _ = "";
    let u = 0;
    let p = WindowParser.EMPTY;
    let m = 0;
    let v = this._typeCodesByName[getXmlNodeName(e)] ?? 0;
    let w = unescape(String(this.parseAttribute(e, WindowParser.NAME, map, WindowParser.EMPTY)));
    b = Number(this.parseAttribute(e, WindowParser.STYLE, map, b));
    _ = String(this.parseAttribute(e, WindowParser.DYNAMIC_STYLE, map, WindowParser.EMPTY));
    u = Number(this.parseAttribute(e, WindowParser.PARAMS, map, u));
    p = unescape(String(this.parseAttribute(e, WindowParser.TAGS, map, p)));
    let flashRectangle = new FlashRectangle();
    flashRectangle.x = Number(this.parseAttribute(e, WindowParser.X, map, WindowParser.ZERO));
    flashRectangle.y = Number(this.parseAttribute(e, WindowParser.Y, map, WindowParser.ZERO));
    flashRectangle.width = Number(this.parseAttribute(e, WindowParser.WIDTH, map, WindowParser.ZERO));
    flashRectangle.height = Number(this.parseAttribute(e, WindowParser.HEIGHT, map, WindowParser.ZERO));
    s = this.parseAttribute(e, WindowParser.VISIBLE, map, String(s)) === WindowParser.TRUE;
    m = Number(this.parseAttribute(e, WindowParser.ID, map, String(m)));
    let C = this.firstChildByTag(e, WindowParser.PARAMS);
    let W = C != null ? this.childElements(C) : [];
    for (let te of W) {
      let J = String(this.parseAttribute(te, WindowParser.NAME, map, WindowParser.EMPTY));
      let ce = this._paramCodesByName[J];
      if (ce != null) u |= ce;
      else throw new Error(`Unknown window parameter "${te.getAttribute(WindowParser.NAME) ?? WindowParser.EMPTY}"!`);
    }
    a =
      (u & WindowParam.WINDOW_PARAM_INHERIT_CAPTION) !== 0
        ? (windowController?.caption ?? WindowParser.EMPTY)
        : WindowParser.EMPTY;
    a = unescape(String(this.parseAttribute(e, WindowParser.CAPTION, map, a)));
    let T = null;
    if (p !== WindowParser.EMPTY) {
      T = p.split(WindowParser.COMMA).map((te) => WindowParser.trimWhiteSpace(te ?? WindowParser.EMPTY));
    }
    let k = this.firstChildByTag(e, WindowParser.VARIABLES);
    let S = this._context.create(
      w,
      null,
      v,
      b,
      u,
      flashRectangle,
      null,
      isIterableWindow(windowController) ? null : windowController,
      m,
      this.parsePropertyArray(k),
      _,
      T,
    );
    if (S == null) return null;
    if (this.hasAttribute(e, WindowParser.WIDTH_MIN)) {
      S.limits.minWidth = Number(this.parseAttribute(e, WindowParser.WIDTH_MIN, map, S.limits.minWidth));
    }
    if (this.hasAttribute(e, WindowParser.WIDTH_MAX)) {
      S.limits.maxWidth = Number(this.parseAttribute(e, WindowParser.WIDTH_MAX, map, S.limits.maxWidth));
    }
    if (this.hasAttribute(e, WindowParser.HEIGHT_MIN)) {
      S.limits.minHeight = Number(this.parseAttribute(e, WindowParser.HEIGHT_MIN, map, S.limits.minHeight));
    }
    if (this.hasAttribute(e, WindowParser.HEIGHT_MAX)) {
      S.limits.maxHeight = Number(this.parseAttribute(e, WindowParser.HEIGHT_MAX, map, S.limits.maxHeight));
    }
    S.limits.limit();
    f = this.parseAttribute(e, WindowParser.BACKGROUND, map, String(S.background)) === WindowParser.TRUE;
    c = Number(this.parseAttribute(e, WindowParser.BLEND, map, String(S.blend)));
    o = this.parseAttribute(e, WindowParser.CLIPPING, map, String(S.clipping)) === WindowParser.TRUE;
    d = String(this.parseAttribute(e, WindowParser.COLOR, map, String(S.color)));
    l = Number(this.parseAttribute(e, WindowParser.THRESHOLD, map, String(S.mouseThreshold)));
    if (S.caption !== a) {
      S.caption = a;
    }
    if (S.blend !== c) {
      S.blend = c;
    }
    if (S.visible !== s) {
      S.visible = s;
    }
    if (S.clipping !== o) {
      S.clipping = o;
    }
    if (S.background !== f) {
      S.background = f;
    }
    if (S.mouseThreshold !== l) {
      S.mouseThreshold = l;
    }
    let V = d.charAt(1) === WindowParser.X ? parseInt(d, 16) : Number(d);
    if (S.color !== V) {
      S.color = V;
    }
    let z = this.firstChildByTag(e, WindowParser.FILTERS);
    let X = z != null ? this.childElements(z) : [];
    if (X.length > 0) {
      let te = [];
      for (let J of X) {
        let ce = this.buildBitmapFilter(J);
        if (ce != null) {
          te.push(ce);
        }
      }
      S.filters = te;
    }
    if (windowController != null && isIterableWindow(windowController)) {
      if (
        S.x !== flashRectangle.x ||
        S.y !== flashRectangle.y ||
        S.width !== flashRectangle.width ||
        S.height !== flashRectangle.height
      ) {
        if (
          (u & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK) ===
          WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER
        ) {
          S.x = flashRectangle.x;
        }
        if (
          (u & WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK) ===
          WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER
        ) {
          S.y = flashRectangle.y;
        }
      }
      let te = null;
      try {
        te = windowController.iterator;
      } catch {
        te = null;
      }
      if (te != null) {
        writeWindowProperty(te, te.length, S);
      } else {
        windowController.addChild(S);
      }
    }
    let Y = this.firstChildByTag(e, WindowParser.CHILDREN);
    if (Y != null) {
      let te = this.childElements(Y);
      if (isAutoRearrangeWindow(S)) {
        S.setAutoRearrange(false);
      }
      for (let J of te) this.parseSingleWindowEntity(J, S, map);
    }
    if (isAutoRearrangeWindow(S)) {
      S.setAutoRearrange(true);
    }
    return S;
  }
  hasAttribute(e, t) {
    return e instanceof Element ? this.cachedAttribute(e, t) != null : e.attribute(t).length() > 0;
  }
  parseAttribute(e, t, map, a) {
    let s =
      e instanceof Element ? this.cachedAttribute(e, t) : e.attribute(t).length() > 0 ? String(e.attribute(t)) : null;
    if (s == null) return a;
    let o = s;
    if (map != null && o.charAt(0) === WindowParser.VAR) {
      let property = map.getProperty(o.slice(1));
      if (property == null) throw new Error(`Shared variable not defined: "${s}"!`);
      o = String(property);
    }
    return o;
  }
  parsePropertyArray(e) {
    if (e == null) return [];
    let t = this._propertyArrayCache.get(e);
    if (t != null) return t.slice();
    let r = XMLPropertyArrayParser.parse(new XMLList(this.childElements(e).map((a) => new XML(a))));
    this._propertyArrayCache.set(e, r);
    return r.slice();
  }
  windowToXMLString(windowModel) {
    if (windowModel.dynamicStyle.length < 3) {
      windowModel.dynamicStyle = "";
    }
    if (windowModel.dynamicStyle !== "") {
      windowModel.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    }
    let t = this._typeNamesByCode[windowModel.type] ?? WindowParser.EMPTY;
    let limits = windowModel.limits;
    let a = windowModel;
    let s =
      `<${t} x="${windowModel.x}" y="${windowModel.y}" width="${windowModel.width}" height="${windowModel.height}" params="${windowModel.param}" style="${windowModel.style}"` +
      (windowModel.dynamicStyle !== WindowParser.EMPTY
        ? ` dynamic_style="${windowModel.dynamicStyle}"`
        : WindowParser.EMPTY) +
      (windowModel.name !== WindowParser.EMPTY ? ` name="${escape(windowModel.name)}"` : WindowParser.EMPTY) +
      (windowModel.caption !== WindowParser.EMPTY ? ` caption="${escape(windowModel.caption)}"` : WindowParser.EMPTY) +
      (windowModel.id !== 0 ? ` id="${windowModel.id}"` : WindowParser.EMPTY) +
      (windowModel.color !== 16777215
        ? ` color="0x${windowModel.alpha.toString(16)}${windowModel.color.toString(16)}"`
        : WindowParser.EMPTY) +
      (windowModel.blend !== 1 ? ` blend="${windowModel.blend}"` : WindowParser.EMPTY) +
      (windowModel.visible !== true ? ` visible="${windowModel.visible}"` : WindowParser.EMPTY) +
      (windowModel.clipping !== true ? ` clipping="${windowModel.clipping}"` : WindowParser.EMPTY) +
      (windowModel.background !== false ? ` background="${windowModel.background}"` : WindowParser.EMPTY) +
      (windowModel.mouseThreshold !== 10 ? ` treshold="${windowModel.mouseThreshold}"` : WindowParser.EMPTY) +
      (windowModel.tags.length > 0 ? ` tags="${escape(windowModel.tags.toString())}"` : WindowParser.EMPTY) +
      (limits.minWidth > Number.MIN_SAFE_INTEGER ? ` width_min="${limits.minWidth}"` : WindowParser.EMPTY) +
      (limits.maxWidth < Number.MAX_SAFE_INTEGER ? ` width_max="${limits.maxWidth}"` : WindowParser.EMPTY) +
      (limits.minHeight > Number.MIN_SAFE_INTEGER ? ` height_min="${limits.minHeight}"` : WindowParser.EMPTY) +
      (limits.maxHeight < Number.MAX_SAFE_INTEGER ? ` height_max="${limits.maxHeight}"` : WindowParser.EMPTY) +
      ">\r";
    if (windowModel.filters && windowModel.filters.length > 0) {
      s += "	<filters>\r";
      for (let c of windowModel.filters) s += `		${this.filterToXmlString(c)}\r`;
      s += "	</filters>\r";
    }
    let o = WindowParser.EMPTY;
    if (isIterableWindow(a)) {
      let iterator = a.iterator;
      for (let i = 0; i < iterator.length; i++) {
        let l = readWindowProperty(iterator, i);
        if (l != null && l.tags.indexOf(WindowParser.ELEMENT_TAG_EXCLUDE) === -1) {
          o += this.windowToXMLString(l);
        }
      }
    } else
      for (let i = 0; i < a.numChildren; i++) {
        let f = a.getChildAt(i);
        if (f != null && f.tags.indexOf(WindowParser.ELEMENT_TAG_EXCLUDE) === -1) {
          o += this.windowToXMLString(f);
        }
      }
    if (o.length > 0) {
      s += `	<children>\r${o}	</children>\r`;
    }
    let properties = windowModel.properties;
    if (properties != null && properties.length > 0) {
      let c = "	<variables>\r";
      let f = false;
      for (let l of properties)
        if (l.valid) {
          c += `		${l.toXMLString()}\r`;
          f = true;
        }
      c += "	</variables>\r";
      if (f) {
        s += c;
      }
    }
    s += `</${t}>\r`;
    return s;
  }
  buildBitmapFilter(e) {
    switch (getXmlNodeName(e)) {
      case "DropShadowFilter":
        return new FlashDropShadowFilter(
          Number(this.parseAttribute(e, "distance", null, "0")),
          Number(this.parseAttribute(e, "angle", null, "45")),
          Number(this.parseAttribute(e, "color", null, "0")),
          Number(this.parseAttribute(e, "alpha", null, "1")),
          Number(this.parseAttribute(e, "blurX", null, "0")),
          Number(this.parseAttribute(e, "blurY", null, "0")),
          Number(this.parseAttribute(e, "strength", null, "1")),
          Number(this.parseAttribute(e, "quality", null, "1")),
          this.parseAttribute(e, "inner", null, "false") === "true",
          this.parseAttribute(e, "knockout", null, "false") === "true",
          this.parseAttribute(e, "hideObject", null, "false") === "true",
        );
      default:
        return null;
    }
  }
  childElements(e) {
    let t = this._childElementsCache.get(e);
    if (t != null) return t;
    let r = Array.from(e.children);
    this._childElementsCache.set(e, r);
    return r;
  }
  childrenByTag(e, t) {
    let r = this._childrenByTagCache.get(e);
    if (r == null) {
      r = new Map();
      this._childrenByTagCache.set(e, r);
    }
    let a = r.get(t);
    if (a != null) return a;
    let s = this.childElements(e).filter((o) => getXmlNodeName(o) === t);
    r.set(t, s);
    return s;
  }
  firstChildElement(e) {
    return this.childElements(e)[0] ?? null;
  }
  firstChildByTag(e, t) {
    return this.childrenByTag(e, t)[0] ?? null;
  }
  cachedAttribute(e, t) {
    let r = this._attributeCache.get(e);
    if (r == null) {
      r = new Map();
      this._attributeCache.set(e, r);
    }
    if (r.has(t)) return r.get(t) ?? null;
    let attribute = e.getAttribute(t);
    r.set(t, attribute);
    return attribute;
  }
  filterToXmlString(bitmapFilter) {
    if (bitmapFilter instanceof FlashDropShadowFilter) {
      let t = "<DropShadowFilter";
      t += bitmapFilter.distance !== 0 ? ` distance="${bitmapFilter.distance}"` : "";
      t += bitmapFilter.angle !== 45 ? ` angle="${bitmapFilter.angle}"` : "";
      t += bitmapFilter.color !== 0 ? ` color="${bitmapFilter.color}"` : "";
      t += bitmapFilter.alpha !== 1 ? ` alpha="${bitmapFilter.alpha}"` : "";
      t += bitmapFilter.blurX !== 0 ? ` blurX="${bitmapFilter.blurX}"` : "";
      t += bitmapFilter.blurY !== 0 ? ` blurY="${bitmapFilter.blurY}"` : "";
      t += bitmapFilter.strength !== 1 ? ` strength="${bitmapFilter.strength}"` : "";
      t += bitmapFilter.quality !== 1 ? ` quality="${bitmapFilter.quality}"` : "";
      t += bitmapFilter.inner !== false ? ` inner="${bitmapFilter.inner}"` : "";
      t += bitmapFilter.knockout !== false ? ` knockout="${bitmapFilter.knockout}"` : "";
      t += bitmapFilter.hideObject !== false ? ` hideObject="${bitmapFilter.hideObject}"` : "";
      t += " />";
      return t;
    }
    return WindowParser.EMPTY;
  }
  static trimWhiteSpace(e) {
    return e
      .replace(WindowParser.TRIM_END_REGEXP, WindowParser.EMPTY)
      .replace(WindowParser.TRIM_START_REGEXP, WindowParser.EMPTY);
  }
};
