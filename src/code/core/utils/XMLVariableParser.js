var XMLVariableParser = class {
  static {
    __name(this, "XMLVariableParser");
  }
  static HEX = "hex";
  static INT = "int";
  static UINT = "uint";
  static NUMBER = "Number";
  static FLOAT = "float";
  static BOOLEAN = "Boolean";
  static BOOL = "bool";
  static STRING = "String";
  static POINT = "Point";
  static RECTANGLE = "Rectangle";
  static ARRAY = "Array";
  static MAP = "Map";
  static KEY = "key";
  static TYPE = "type";
  static VALUE = "value";
  static TRUE = "true";
  static X = "x";
  static Y = "y";
  static WIDTH = "width";
  static HEIGHT = "height";
  static COMMA = ",";
  static parseVariableList(e, t, r = null) {
    let a = this.toVariableElements(e);
    for (let s of a) this.parseVariableToken(s, t, r);
    return a.length;
  }
  static castStringToType(e, t) {
    switch (t) {
      case this.UINT:
      case this.INT:
      case this.NUMBER:
      case this.FLOAT:
      case this.HEX:
        return Number(e);
      case this.BOOLEAN:
      case this.BOOL:
        return e === this.TRUE || Number(e) > 0;
      case this.ARRAY:
        return e.split(this.COMMA);
      default:
        return String(e);
    }
  }
  static parseValueType(e, t) {
    let r = this.coerceToDomElement(e);
    switch (t) {
      case this.STRING:
        return r?.textContent ?? "";
      case this.POINT: {
        let a = new FlashPoint();
        a.x = Number(r?.getAttribute(this.X) ?? 0);
        a.y = Number(r?.getAttribute(this.Y) ?? 0);
        return a;
      }
      case this.RECTANGLE: {
        let a = new FlashRectangle();
        a.x = Number(r?.getAttribute(this.X) ?? 0);
        a.y = Number(r?.getAttribute(this.Y) ?? 0);
        a.width = Number(r?.getAttribute(this.WIDTH) ?? 0);
        a.height = Number(r?.getAttribute(this.HEIGHT) ?? 0);
        return a;
      }
      case this.ARRAY: {
        let a = new HabboMap();
        this.parseVariableList(r != null ? Array.from(r.children) : [], a);
        let s = [];
        for (let o of a.getKeys()) s.push(a.getValue(o));
        return s;
      }
      case this.MAP: {
        let a = new HabboMap();
        this.parseVariableList(r != null ? Array.from(r.children) : [], a);
        return a;
      }
      default:
        throw new Error(`Unable to parse data type "${t}", unknown type!`);
    }
  }
  static parseVariableToken(e, t, r = null) {
    let a = e.getAttribute(this.KEY) ?? "";
    let s = e.getAttribute(this.TYPE) ?? this.STRING;
    let o = e.getAttribute(this.VALUE);
    if (!a) {
      a = this.childElementText(e, this.KEY);
    }
    if (o != null) t.setProperty(a, this.castStringToType(o, s));
    else {
      let d = this.findChildElement(e, this.VALUE);
      if (d != null) {
        let c = d.children.item(0);
        if (c != null) {
          s = c.tagName;
          t.setProperty(a, this.parseValueType(c, s));
        }
      } else if (s === this.MAP || s === this.ARRAY) {
        t.setProperty(a, this.parseValueType(e, s));
      }
    }
    r?.push(s);
  }
  static toVariableElements(e) {
    if (this.isXmlListWrapper(e)) return e.toDomElements();
    if (Array.isArray(e)) return e.map((t) => this.coerceToDomElement(t)).filter((t) => t != null);
    if (this.isXmlWrapper(e)) return Array.from(e.toDomElement()?.children ?? []);
    if (this.isDomElement(e)) return Array.from(e.children);
    if (typeof e == "string") {
      let r = new DOMParser().parseFromString(e, "text/xml");
      return Array.from(r.documentElement?.children ?? []);
    }
    return e != null && typeof e == "object" && "length" in e
      ? Array.from(e)
          .map((t) => this.coerceToDomElement(t))
          .filter((t) => t != null)
      : [];
  }
  static coerceToDomElement(e) {
    return this.isXmlWrapper(e)
      ? (e.toDomElement() ?? null)
      : this.isDomElement(e)
        ? e
        : typeof e == "string"
          ? (new DOMParser().parseFromString(e, "text/xml").documentElement ?? null)
          : null;
  }
  static findChildElement(e, t) {
    return Array.from(e.children).find((r) => r.tagName === t);
  }
  static childElementText(e, t) {
    return this.findChildElement(e, t)?.textContent ?? "";
  }
  static isDomElement(e) {
    return e instanceof Element;
  }
  static isXmlWrapper(e) {
    return e != null && typeof e == "object" && "toDomElement" in e;
  }
  static isXmlListWrapper(e) {
    return e != null && typeof e == "object" && "toDomElements" in e;
  }
};
