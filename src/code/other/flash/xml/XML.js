var XML = class XML {
  constructor(e) {
    this._node = e;
  }
  static {
    __name(this, "XML");
  }
  clone() {
    return new XML(this._node?.cloneNode(true) ?? null);
  }
  attribute(e) {
    if (!(this._node instanceof Element)) return createXmlList([]);
    let t = this._node.getAttributeNode(e);
    return createXmlList(t != null ? [t.value] : []);
  }
  child(e) {
    return this._node instanceof Element
      ? createXmlList(
          Array.from(this._node.children)
            .filter((t) => t.tagName === e)
            .map((t) => new XML(t)),
        )
      : createXmlList([]);
  }
  children() {
    return this._node instanceof Element
      ? createXmlList(Array.from(this._node.children).map((e) => new XML(e)))
      : createXmlList([]);
  }
  localName() {
    return this._node instanceof Element
      ? (this._node.localName ?? this._node.tagName)
      : this._node instanceof Attr
        ? (this._node.localName ?? this._node.name)
        : "";
  }
  name() {
    return this.localName();
  }
  appendChild(e) {
    if (!(this._node instanceof Element)) return this;
    let t = coerceToXml(e);
    if (t instanceof XML) {
      let r = t.toDomNode();
      if (r != null) {
        this._node.appendChild(importDomNode(r, this._node.ownerDocument));
      }
    } else if (typeof t == "string" && t.length > 0) {
      let r = parseXmlElement(t);
      if (r != null) {
        this._node.appendChild(importDomNode(r, this._node.ownerDocument));
      } else {
        this._node.appendChild(this._node.ownerDocument.createTextNode(t));
      }
    }
    return this;
  }
  appendChildElement(e, t = null) {
    if (!(this._node instanceof Element)) return new XML(null);
    let r = createDomElement(e, t, this._node.ownerDocument);
    this._node.appendChild(r);
    return new XML(r);
  }
  toXMLString() {
    return serializeDomNode(this._node);
  }
  toDomNode() {
    return this._node;
  }
  toDomElement() {
    return this._node instanceof Element ? this._node : null;
  }
  toString() {
    return this._node instanceof Attr
      ? this._node.value
      : this._node instanceof Text
        ? this._node.data
        : this._node instanceof Element && Array.from(this._node.children).length === 0
          ? (this._node.textContent ?? "")
          : this.toXMLString();
  }
  valueOf() {
    return this.toString();
  }
  [Symbol.toPrimitive]() {
    return this.toString();
  }
};
