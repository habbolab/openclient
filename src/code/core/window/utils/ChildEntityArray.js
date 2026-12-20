var ChildEntityArray = class extends ChildEntityArrayReader {
  static {
    __name(this, "ChildEntityArray");
  }
  removeChild(unknownICoreWindowUtils3) {
    let index = this._array.indexOf(unknownICoreWindowUtils3);
    return index < 0 ? null : (this._array.splice(index, 1), unknownICoreWindowUtils3);
  }
  addChild(unknownICoreWindowUtils3) {
    this._array.push(unknownICoreWindowUtils3);
    return unknownICoreWindowUtils3;
  }
  addChildAt(unknownICoreWindowUtils3, index) {
    this._array.splice(index, 0, unknownICoreWindowUtils3);
    return unknownICoreWindowUtils3;
  }
  removeChildAt(index) {
    let child = this._array[index] ?? null;
    return child != null ? (this._array.splice(index, 1), child) : null;
  }
  setChildIndex(unknownICoreWindowUtils3, newIndex) {
    let index = this._array.indexOf(unknownICoreWindowUtils3);
    if (index > -1 && newIndex !== index) {
      this._array.splice(index, 1);
      this._array.splice(newIndex, 0, unknownICoreWindowUtils3);
    }
  }
  swapChildren(firstChild, secondChild) {
    if (firstChild == null || secondChild == null || firstChild === secondChild) return;
    let firstIndex = this._array.indexOf(firstChild);
    if (firstIndex < 0) return;
    let secondIndex = this._array.indexOf(secondChild);
    if (!(secondIndex < 0)) {
      if (secondIndex < firstIndex) {
        let swapChild = firstChild;
        firstChild = secondChild;
        secondChild = swapChild;
        let swapIndex = firstIndex;
        firstIndex = secondIndex;
        secondIndex = swapIndex;
      }
      this._array.splice(secondIndex, 1);
      this._array.splice(firstIndex, 1);
      this._array.splice(firstIndex, 0, secondChild);
      this._array.splice(secondIndex, 0, firstChild);
    }
  }
  swapChildrenAt(firstIndex, secondIndex) {
    let firstChild = this._array[firstIndex];
    let secondChild = this._array[secondIndex];
    if (firstChild != null && secondChild != null) {
      this.swapChildren(firstChild, secondChild);
    }
  }
};
