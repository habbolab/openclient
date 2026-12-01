var XMLList = class {
  static {
    __name(this, "XMLList");
  }
  _items;
  constructor(e) {
    this._items = Array.from(e, cloneXmlListItem);
    for (let t = 0; t < this._items.length; t++) this[t] = this._items[t];
  }
  length() {
    return this._items.length;
  }
  child(e) {
    let t = [];
    for (let r of this._items)
      if (r instanceof XML) {
        t.push(...r.child(e).toArray());
      }
    return createXmlList(t);
  }
  children() {
    let e = [];
    for (let t of this._items)
      if (t instanceof XML) {
        e.push(...t.children().toArray());
      }
    return createXmlList(e);
  }
  charAt(e) {
    return this.toString().charAt(e);
  }
  slice(e, t) {
    return this.toString().slice(e, t);
  }
  toArray() {
    return this._items.map(cloneXmlListItem);
  }
  toDomElements() {
    return this._items.map((e) => (e instanceof XML ? e.toDomElement() : null)).filter((e) => e != null);
  }
  [Symbol.iterator]() {
    return this._items[Symbol.iterator]();
  }
  toString() {
    return this._items.map((e) => String(e)).join("");
  }
  valueOf() {
    return this.toString();
  }
  [Symbol.toPrimitive]() {
    return this.toString();
  }
};
