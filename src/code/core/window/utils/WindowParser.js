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
  constructor(e) {
    this._context = e;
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
  parseAndConstruct(e, t, r) {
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
          if (r == null) {
            r = new HabboMap();
          }
          XMLVariableParser.parseVariableList(u, r);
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
        if (t != null) {
          t.filters = b;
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
          for (let b of l) s = this.parseSingleWindowEntity(b, t, r);
          return s;
      }
    }
    if (getXmlNodeName(o) === WindowParser.WINDOW) {
      let d = this.childElements(o);
      if (d.length > 1) {
        for (let c of d) s = this.parseSingleWindowEntity(c, t, r);
        return s;
      }
      o = d[0] ?? o;
    }
    return this.parseSingleWindowEntity(o, t, r);
  }
  parseSingleWindowXml(e, t, r) {
    let a = e.toDomElement();
    return a == null ? null : this.parseSingleWindowEntity(a, t, r);
  }
  parseSingleWindowEntity(e, t, r) {
    if (this._context == null) return null;
    let a = WindowParser.EMPTY;
    let s = true;
    let o = true;
    let d = "0x00ffffff";
    let c = 1;
    let f = false;
    let l = 10;
    let b = t != null ? t.style : 0;
    let _ = "";
    let u = 0;
    let p = WindowParser.EMPTY;
    let m = 0;
    let v = this._typeCodesByName[getXmlNodeName(e)] ?? 0;
    let w = unescape(String(this.parseAttribute(e, WindowParser.NAME, r, WindowParser.EMPTY)));
    b = Number(this.parseAttribute(e, WindowParser.STYLE, r, b));
    _ = String(this.parseAttribute(e, WindowParser.DYNAMIC_STYLE, r, WindowParser.EMPTY));
    u = Number(this.parseAttribute(e, WindowParser.PARAMS, r, u));
    p = unescape(String(this.parseAttribute(e, WindowParser.TAGS, r, p)));
    let I = new FlashRectangle();
    I.x = Number(this.parseAttribute(e, WindowParser.X, r, WindowParser.ZERO));
    I.y = Number(this.parseAttribute(e, WindowParser.Y, r, WindowParser.ZERO));
    I.width = Number(this.parseAttribute(e, WindowParser.WIDTH, r, WindowParser.ZERO));
    I.height = Number(this.parseAttribute(e, WindowParser.HEIGHT, r, WindowParser.ZERO));
    s = this.parseAttribute(e, WindowParser.VISIBLE, r, String(s)) === WindowParser.TRUE;
    m = Number(this.parseAttribute(e, WindowParser.ID, r, String(m)));
    let C = this.firstChildByTag(e, WindowParser.PARAMS);
    let E = C != null ? this.childElements(C) : [];
    for (let ee of E) {
      let te = String(this.parseAttribute(ee, WindowParser.NAME, r, WindowParser.EMPTY));
      let oe = this._paramCodesByName[te];
      if (oe != null) u |= oe;
      else throw new Error(`Unknown window parameter "${ee.getAttribute(WindowParser.NAME) ?? WindowParser.EMPTY}"!`);
    }
    a = (u & WindowParam.WINDOW_PARAM_INHERIT_CAPTION) !== 0 ? (t?.caption ?? WindowParser.EMPTY) : WindowParser.EMPTY;
    a = unescape(String(this.parseAttribute(e, WindowParser.CAPTION, r, a)));
    let R = null;
    if (p !== WindowParser.EMPTY) {
      R = p.split(WindowParser.COMMA).map((ee) => WindowParser.trimWhiteSpace(ee ?? WindowParser.EMPTY));
    }
    let k = this.firstChildByTag(e, WindowParser.VARIABLES);
    let S = this._context.create(
      w,
      null,
      v,
      b,
      u,
      I,
      null,
      isIterableWindow(t) ? null : t,
      m,
      this.parsePropertyArray(k),
      _,
      R,
    );
    if (S == null) return null;
    if (this.hasAttribute(e, WindowParser.WIDTH_MIN)) {
      S.limits.minWidth = Number(this.parseAttribute(e, WindowParser.WIDTH_MIN, r, S.limits.minWidth));
    }
    if (this.hasAttribute(e, WindowParser.WIDTH_MAX)) {
      S.limits.maxWidth = Number(this.parseAttribute(e, WindowParser.WIDTH_MAX, r, S.limits.maxWidth));
    }
    if (this.hasAttribute(e, WindowParser.HEIGHT_MIN)) {
      S.limits.minHeight = Number(this.parseAttribute(e, WindowParser.HEIGHT_MIN, r, S.limits.minHeight));
    }
    if (this.hasAttribute(e, WindowParser.HEIGHT_MAX)) {
      S.limits.maxHeight = Number(this.parseAttribute(e, WindowParser.HEIGHT_MAX, r, S.limits.maxHeight));
    }
    S.limits.limit();
    f = this.parseAttribute(e, WindowParser.BACKGROUND, r, String(S.background)) === WindowParser.TRUE;
    c = Number(this.parseAttribute(e, WindowParser.BLEND, r, String(S.blend)));
    o = this.parseAttribute(e, WindowParser.CLIPPING, r, String(S.clipping)) === WindowParser.TRUE;
    d = String(this.parseAttribute(e, WindowParser.COLOR, r, String(S.color)));
    l = Number(this.parseAttribute(e, WindowParser.THRESHOLD, r, String(S.mouseThreshold)));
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
    let G = d.charAt(1) === WindowParser.X ? parseInt(d, 16) : Number(d);
    if (S.color !== G) {
      S.color = G;
    }
    let z = this.firstChildByTag(e, WindowParser.FILTERS);
    let Y = z != null ? this.childElements(z) : [];
    if (Y.length > 0) {
      let ee = [];
      for (let te of Y) {
        let oe = this.buildBitmapFilter(te);
        if (oe != null) {
          ee.push(oe);
        }
      }
      S.filters = ee;
    }
    if (t != null && isIterableWindow(t)) {
      if (S.x !== I.x || S.y !== I.y || S.width !== I.width || S.height !== I.height) {
        if (
          (u & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK) ===
          WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER
        ) {
          S.x = I.x;
        }
        if (
          (u & WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK) ===
          WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER
        ) {
          S.y = I.y;
        }
      }
      let ee = null;
      try {
        ee = t.iterator;
      } catch {
        ee = null;
      }
      if (ee != null) {
        writeWindowProperty(ee, ee.length, S);
      } else {
        t.addChild(S);
      }
    }
    let X = this.firstChildByTag(e, WindowParser.CHILDREN);
    if (X != null) {
      let ee = this.childElements(X);
      if (isAutoRearrangeWindow(S)) {
        S.setAutoRearrange(false);
      }
      for (let te of ee) this.parseSingleWindowEntity(te, S, r);
    }
    if (isAutoRearrangeWindow(S)) {
      S.setAutoRearrange(true);
    }
    return S;
  }
  hasAttribute(e, t) {
    return e instanceof Element ? this.cachedAttribute(e, t) != null : e.attribute(t).length() > 0;
  }
  parseAttribute(e, t, r, a) {
    let s =
      e instanceof Element ? this.cachedAttribute(e, t) : e.attribute(t).length() > 0 ? String(e.attribute(t)) : null;
    if (s == null) return a;
    let o = s;
    if (r != null && o.charAt(0) === WindowParser.VAR) {
      let d = r.getProperty(o.slice(1));
      if (d == null) throw new Error(`Shared variable not defined: "${s}"!`);
      o = String(d);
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
  windowToXMLString(e) {
    if (e.dynamicStyle.length < 3) {
      e.dynamicStyle = "";
    }
    if (e.dynamicStyle !== "") {
      e.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    }
    let t = this._typeNamesByCode[e.type] ?? WindowParser.EMPTY;
    let r = e.limits;
    let a = e;
    let s =
      `<${t} x="${e.x}" y="${e.y}" width="${e.width}" height="${e.height}" params="${e.param}" style="${e.style}"` +
      (e.dynamicStyle !== WindowParser.EMPTY ? ` dynamic_style="${e.dynamicStyle}"` : WindowParser.EMPTY) +
      (e.name !== WindowParser.EMPTY ? ` name="${escape(e.name)}"` : WindowParser.EMPTY) +
      (e.caption !== WindowParser.EMPTY ? ` caption="${escape(e.caption)}"` : WindowParser.EMPTY) +
      (e.id !== 0 ? ` id="${e.id}"` : WindowParser.EMPTY) +
      (e.color !== 16777215 ? ` color="0x${e.alpha.toString(16)}${e.color.toString(16)}"` : WindowParser.EMPTY) +
      (e.blend !== 1 ? ` blend="${e.blend}"` : WindowParser.EMPTY) +
      (e.visible !== true ? ` visible="${e.visible}"` : WindowParser.EMPTY) +
      (e.clipping !== true ? ` clipping="${e.clipping}"` : WindowParser.EMPTY) +
      (e.background !== false ? ` background="${e.background}"` : WindowParser.EMPTY) +
      (e.mouseThreshold !== 10 ? ` treshold="${e.mouseThreshold}"` : WindowParser.EMPTY) +
      (e.tags.length > 0 ? ` tags="${escape(e.tags.toString())}"` : WindowParser.EMPTY) +
      (r.minWidth > Number.MIN_SAFE_INTEGER ? ` width_min="${r.minWidth}"` : WindowParser.EMPTY) +
      (r.maxWidth < Number.MAX_SAFE_INTEGER ? ` width_max="${r.maxWidth}"` : WindowParser.EMPTY) +
      (r.minHeight > Number.MIN_SAFE_INTEGER ? ` height_min="${r.minHeight}"` : WindowParser.EMPTY) +
      (r.maxHeight < Number.MAX_SAFE_INTEGER ? ` height_max="${r.maxHeight}"` : WindowParser.EMPTY) +
      ">\r";
    if (e.filters && e.filters.length > 0) {
      s += "	<filters>\r";
      for (let c of e.filters) s += `		${this.filterToXmlString(c)}\r`;
      s += "	</filters>\r";
    }
    let o = WindowParser.EMPTY;
    if (isIterableWindow(a)) {
      let c = a.iterator;
      for (let f = 0; f < c.length; f++) {
        let l = readWindowProperty(c, f);
        if (l != null && l.tags.indexOf(WindowParser.ELEMENT_TAG_EXCLUDE) === -1) {
          o += this.windowToXMLString(l);
        }
      }
    } else
      for (let c = 0; c < a.numChildren; c++) {
        let f = a.getChildAt(c);
        if (f != null && f.tags.indexOf(WindowParser.ELEMENT_TAG_EXCLUDE) === -1) {
          o += this.windowToXMLString(f);
        }
      }
    if (o.length > 0) {
      s += `	<children>\r${o}	</children>\r`;
    }
    let d = e.properties;
    if (d != null && d.length > 0) {
      let c = "	<variables>\r";
      let f = false;
      for (let l of d)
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
    let a = e.getAttribute(t);
    r.set(t, a);
    return a;
  }
  filterToXmlString(e) {
    if (e instanceof FlashDropShadowFilter) {
      let t = "<DropShadowFilter";
      t += e.distance !== 0 ? ` distance="${e.distance}"` : "";
      t += e.angle !== 45 ? ` angle="${e.angle}"` : "";
      t += e.color !== 0 ? ` color="${e.color}"` : "";
      t += e.alpha !== 1 ? ` alpha="${e.alpha}"` : "";
      t += e.blurX !== 0 ? ` blurX="${e.blurX}"` : "";
      t += e.blurY !== 0 ? ` blurY="${e.blurY}"` : "";
      t += e.strength !== 1 ? ` strength="${e.strength}"` : "";
      t += e.quality !== 1 ? ` quality="${e.quality}"` : "";
      t += e.inner !== false ? ` inner="${e.inner}"` : "";
      t += e.knockout !== false ? ` knockout="${e.knockout}"` : "";
      t += e.hideObject !== false ? ` hideObject="${e.hideObject}"` : "";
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
