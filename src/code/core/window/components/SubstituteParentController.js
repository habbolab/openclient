var SubstituteParentController = class extends WindowController {
  static {
    __name(this, "SubstituteParentController");
  }
  static NAME = "_CONTEXT_SUBSTITUTE_PARENT";
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
    this._children = [];
    this._pixelHitTestEnabled = false;
  }
  getGraphicContext(create) {
    return null;
  }
  setupGraphicsContext() {
    return null;
  }
  addChild(windowModel) {
    this._children.push(windowModel);
    return windowModel;
  }
  addChildAt(windowModel, index) {
    let child = windowModel;
    let parent = child.parent;
    if (parent !== null) {
      parent.removeChild(child);
    }
    this._children.splice(index, 0, windowModel);
    child.parent = this;
    return windowModel;
  }
  getChildAt(index) {
    return this._children && index < this._children.length ? this._children[index] : null;
  }
  getChildByID(id) {
    if (this._children) {
      for (let child of this._children) if (child.id === id) return child;
    }
    return null;
  }
  getChildByName(name) {
    if (this._children) {
      for (let child of this._children) if (child.name === name) return child;
    }
    return null;
  }
  findChildByName(name) {
    if (this._children) {
      for (let child of this._children) if (child.name === name) return child;
      for (let child of this._children) {
        let descendant = child.findChildByName(name);
        if (descendant) return descendant;
      }
    }
    return null;
  }
  removeChild(windowModel) {
    let index = this._children.indexOf(windowModel);
    return index > -1 ? (this._children.splice(index, 1), (windowModel.parent = null), windowModel) : null;
  }
  setChildIndex(windowModel, newIndex) {
    let index = this._children.indexOf(windowModel);
    if (index > -1 && newIndex !== index) {
      this._children.splice(index, 1);
      this._children.splice(newIndex, 0, windowModel);
    }
  }
  swapChildren(firstChild, secondChild) {
    if (firstChild === null || secondChild === null || firstChild === secondChild) return;
    let firstIndex = this._children.indexOf(firstChild);
    if (firstIndex < 0) return;
    let secondIndex = this._children.indexOf(secondChild);
    if (!(secondIndex < 0)) {
      if (secondIndex < firstIndex) {
        [firstChild, secondChild] = [secondChild, firstChild];
        [firstIndex, secondIndex] = [secondIndex, firstIndex];
      }
      this._children.splice(secondIndex, 1);
      this._children.splice(firstIndex, 1);
      this._children.splice(firstIndex, 0, secondChild);
      this._children.splice(secondIndex, 0, firstChild);
    }
  }
  swapChildrenAt(firstIndex, secondIndex) {
    this.swapChildren(this._children[firstIndex], this._children[secondIndex]);
  }
};
