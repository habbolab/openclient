var InterfaceStructList = class {
  static {
    __name(this, "InterfaceStructList");
  }
  _list = [];
  get length() {
    return this._list.length;
  }
  get disposed() {
    return this._list == null;
  }
  dispose() {
    for (; this._list.length > 0;) this._list.pop()?.dispose();
    this._list = null;
  }
  insert(interfaceStruct) {
    this._list.push(interfaceStruct);
    return this._list.length;
  }
  remove(index) {
    if (index >= 0 && index < this._list.length) {
      let [struct] = this._list.splice(index, 1);
      return struct;
    }
    throw new Error("Index out of range!");
  }
  find(identifier) {
    return this.getStructByInterface(identifier)?.unknown ?? null;
  }
  getStructByInterface(identifier) {
    let qualifiedClassName = getQualifiedClassName(identifier);
    return this._list.find((struct) => struct.iis === qualifiedClassName) ?? null;
  }
  getIndexByInterface(identifier) {
    let qualifiedClassName = getQualifiedClassName(identifier);
    return this._list.findIndex((struct) => struct.iis === qualifiedClassName);
  }
  mapStructsByInterface(identifier, structs) {
    let qualifiedClassName = getQualifiedClassName(identifier);
    let matches = this._list.filter((struct) => struct.iis === qualifiedClassName);
    structs.push(...matches);
    return matches.length;
  }
  getStructByImplementor(unknown) {
    return this._list.find((struct) => struct.unknown === unknown) ?? null;
  }
  getIndexByImplementor(unknown) {
    return this._list.findIndex((struct) => struct.unknown === unknown);
  }
  mapStructsByImplementor(unknown, structs) {
    let matches = this._list.filter((struct) => struct.unknown === unknown);
    structs.push(...matches);
    return matches.length;
  }
  getStructByIndex(index) {
    return this._list[index] ?? null;
  }
  getTotalReferenceCount() {
    return this._list.reduce((total, struct) => total + struct.references, 0);
  }
};
