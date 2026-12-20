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
  static parseVariableList(e, map, r = null) {
    let a = this.toVariableElements(e);
    for (let s of a) this.parseVariableToken(s, map, r);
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
        let flashPoint = new FlashPoint();
        flashPoint.x = Number(r?.getAttribute(this.X) ?? 0);
        flashPoint.y = Number(r?.getAttribute(this.Y) ?? 0);
        return flashPoint;
      }
      case this.RECTANGLE: {
        let flashRectangle = new FlashRectangle();
        flashRectangle.x = Number(r?.getAttribute(this.X) ?? 0);
        flashRectangle.y = Number(r?.getAttribute(this.Y) ?? 0);
        flashRectangle.width = Number(r?.getAttribute(this.WIDTH) ?? 0);
        flashRectangle.height = Number(r?.getAttribute(this.HEIGHT) ?? 0);
        return flashRectangle;
      }
      case this.ARRAY: {
        let habboMap = new HabboMap();
        this.parseVariableList(r != null ? Array.from(r.children) : [], habboMap);
        let s = [];
        for (let o of habboMap.getKeys()) s.push(habboMap.getValue(o));
        return s;
      }
      case this.MAP: {
        let habboMap = new HabboMap();
        this.parseVariableList(r != null ? Array.from(r.children) : [], habboMap);
        return habboMap;
      }
      default:
        throw new Error(`Unable to parse data type "${t}", unknown type!`);
    }
  }
  static parseVariableToken(e, map, r = null) {
    let a = e.getAttribute(this.KEY) ?? "";
    let s = e.getAttribute(this.TYPE) ?? this.STRING;
    let attribute = e.getAttribute(this.VALUE);
    if (!a) {
      a = this.childElementText(e, this.KEY);
    }
    if (attribute != null) map.setProperty(a, this.castStringToType(attribute, s));
    else {
      let childElement = this.findChildElement(e, this.VALUE);
      if (childElement != null) {
        let c = childElement.children.item(0);
        if (c != null) {
          s = c.tagName;
          map.setProperty(a, this.parseValueType(c, s));
        }
      } else if (s === this.MAP || s === this.ARRAY) {
        map.setProperty(a, this.parseValueType(e, s));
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
