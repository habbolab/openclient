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
  static parseVariableList(source, map, types = null) {
    let variableElements = this.toVariableElements(source);
    for (let variableElement of variableElements) this.parseVariableToken(variableElement, map, types);
    return variableElements.length;
  }
  static castStringToType(text, type) {
    switch (type) {
      case this.UINT:
      case this.INT:
      case this.NUMBER:
      case this.FLOAT:
      case this.HEX:
        return Number(text);
      case this.BOOLEAN:
      case this.BOOL:
        return text === this.TRUE || Number(text) > 0;
      case this.ARRAY:
        return text.split(this.COMMA);
      default:
        return String(text);
    }
  }
  static parseValueType(source, type) {
    let element = this.coerceToDomElement(source);
    switch (type) {
      case this.STRING:
        return element?.textContent ?? "";
      case this.POINT: {
        let flashPoint = new FlashPoint();
        flashPoint.x = Number(element?.getAttribute(this.X) ?? 0);
        flashPoint.y = Number(element?.getAttribute(this.Y) ?? 0);
        return flashPoint;
      }
      case this.RECTANGLE: {
        let flashRectangle = new FlashRectangle();
        flashRectangle.x = Number(element?.getAttribute(this.X) ?? 0);
        flashRectangle.y = Number(element?.getAttribute(this.Y) ?? 0);
        flashRectangle.width = Number(element?.getAttribute(this.WIDTH) ?? 0);
        flashRectangle.height = Number(element?.getAttribute(this.HEIGHT) ?? 0);
        return flashRectangle;
      }
      case this.ARRAY: {
        let habboMap = new HabboMap();
        this.parseVariableList(element != null ? Array.from(element.children) : [], habboMap);
        let values = [];
        for (let key of habboMap.getKeys()) values.push(habboMap.getValue(key));
        return values;
      }
      case this.MAP: {
        let habboMap = new HabboMap();
        this.parseVariableList(element != null ? Array.from(element.children) : [], habboMap);
        return habboMap;
      }
      default:
        throw new Error(`Unable to parse data type "${type}", unknown type!`);
    }
  }
  static parseVariableToken(variableElement, map, types = null) {
    let key = variableElement.getAttribute(this.KEY) ?? "";
    let type = variableElement.getAttribute(this.TYPE) ?? this.STRING;
    let attribute = variableElement.getAttribute(this.VALUE);
    if (!key) {
      key = this.childElementText(variableElement, this.KEY);
    }
    if (attribute != null) map.setProperty(key, this.castStringToType(attribute, type));
    else {
      let childElement = this.findChildElement(variableElement, this.VALUE);
      if (childElement != null) {
        let valueElement = childElement.children.item(0);
        if (valueElement != null) {
          type = valueElement.tagName;
          map.setProperty(key, this.parseValueType(valueElement, type));
        }
      } else if (type === this.MAP || type === this.ARRAY) {
        map.setProperty(key, this.parseValueType(variableElement, type));
      }
    }
    types?.push(type);
  }
  static toVariableElements(source) {
    if (this.isXmlListWrapper(source)) return source.toDomElements();
    if (Array.isArray(source))
      return source.map((element) => this.coerceToDomElement(element)).filter((element) => element != null);
    if (this.isXmlWrapper(source)) return Array.from(source.toDomElement()?.children ?? []);
    if (this.isDomElement(source)) return Array.from(source.children);
    if (typeof source == "string") {
      let xmlDocument = new DOMParser().parseFromString(source, "text/xml");
      return Array.from(xmlDocument.documentElement?.children ?? []);
    }
    return source != null && typeof source == "object" && "length" in source
      ? Array.from(source)
          .map((item) => this.coerceToDomElement(item))
          .filter((element) => element != null)
      : [];
  }
  static coerceToDomElement(source) {
    return this.isXmlWrapper(source)
      ? (source.toDomElement() ?? null)
      : this.isDomElement(source)
        ? source
        : typeof source == "string"
          ? (new DOMParser().parseFromString(source, "text/xml").documentElement ?? null)
          : null;
  }
  static findChildElement(parent, tagName) {
    return Array.from(parent.children).find((child) => child.tagName === tagName);
  }
  static childElementText(parent, tagName) {
    return this.findChildElement(parent, tagName)?.textContent ?? "";
  }
  static isDomElement(source) {
    return source instanceof Element;
  }
  static isXmlWrapper(source) {
    return source != null && typeof source == "object" && "toDomElement" in source;
  }
  static isXmlListWrapper(source) {
    return source != null && typeof source == "object" && "toDomElements" in source;
  }
};
