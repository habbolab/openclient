var ChildEntityArrayReader = class {
  static {
    __name(this, "ChildEntityArrayReader");
  }
  _array = [];
  get numChildren() {
    return this._array.length;
  }
  getChildAt(index) {
    return this._array[index] ?? null;
  }
  getChildByID(id) {
    for (let child of this._array) if (child.id === id) return child;
    return null;
  }
  getChildByName(name) {
    for (let child of this._array) if (child.name === name) return child;
    return null;
  }
  getChildIndex(child) {
    return this._array.indexOf(child);
  }
  groupChildrenWithID(id, result) {
    let count = 0;
    for (let child of this._array)
      if (child.id === id) {
        result.push(child);
        count++;
      }
    return count;
  }
};
