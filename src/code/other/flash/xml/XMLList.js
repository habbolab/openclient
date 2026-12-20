var XMLList = class {
  static {
    __name(this, "XMLList");
  }
  _items;
  constructor(items) {
    this._items = Array.from(items, cloneXmlListItem);
    for (let i = 0; i < this._items.length; i++) this[i] = this._items[i];
  }
  length() {
    return this._items.length;
  }
  child(name) {
    let matches = [];
    for (let item of this._items)
      if (item instanceof XML) {
        matches.push(...item.child(name).toArray());
      }
    return createXmlList(matches);
  }
  children() {
    let matches = [];
    for (let item of this._items)
      if (item instanceof XML) {
        matches.push(...item.children().toArray());
      }
    return createXmlList(matches);
  }
  charAt(index) {
    return this.toString().charAt(index);
  }
  slice(start, end) {
    return this.toString().slice(start, end);
  }
  toArray() {
    return this._items.map(cloneXmlListItem);
  }
  toDomElements() {
    return this._items
      .map((item) => (item instanceof XML ? item.toDomElement() : null))
      .filter((element) => element != null);
  }
  [Symbol.iterator]() {
    return this._items[Symbol.iterator]();
  }
  toString() {
    return this._items.map((item) => String(item)).join("");
  }
  valueOf() {
    return this.toString();
  }
  [Symbol.toPrimitive]() {
    return this.toString();
  }
};
