var XML = class XML {
  constructor(node) {
    this._node = node;
  }
  static {
    __name(this, "XML");
  }
  clone() {
    return new XML(this._node?.cloneNode(true) ?? null);
  }
  attribute(name) {
    if (!(this._node instanceof Element)) return createXmlList([]);
    let attributeNode = this._node.getAttributeNode(name);
    return createXmlList(attributeNode != null ? [attributeNode.value] : []);
  }
  child(name) {
    return this._node instanceof Element
      ? createXmlList(
          Array.from(this._node.children)
            .filter((element) => element.tagName === name)
            .map((element) => new XML(element)),
        )
      : createXmlList([]);
  }
  children() {
    return this._node instanceof Element
      ? createXmlList(Array.from(this._node.children).map((element) => new XML(element)))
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
  appendChild(child) {
    if (!(this._node instanceof Element)) return this;
    let coercedChild = coerceToXml(child);
    if (coercedChild instanceof XML) {
      let domNode = coercedChild.toDomNode();
      if (domNode != null) {
        this._node.appendChild(importDomNode(domNode, this._node.ownerDocument));
      }
    } else if (typeof coercedChild == "string" && coercedChild.length > 0) {
      let domNode = parseXmlElement(coercedChild);
      if (domNode != null) {
        this._node.appendChild(importDomNode(domNode, this._node.ownerDocument));
      } else {
        this._node.appendChild(this._node.ownerDocument.createTextNode(coercedChild));
      }
    }
    return this;
  }
  appendChildElement(name, attributes = null) {
    if (!(this._node instanceof Element)) return new XML(null);
    let domElement = createDomElement(name, attributes, this._node.ownerDocument);
    this._node.appendChild(domElement);
    return new XML(domElement);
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
