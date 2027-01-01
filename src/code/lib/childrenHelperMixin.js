var childrenHelperMixin;
var initChildrenHelperMixin = __esm(() => {
  "use strict";

  initRemoveItems();
  initDeprecation();
  childrenHelperMixin = {
    allowChildren: true,
    removeChildren(beginIndex = 0, endIndex) {
      let end = endIndex ?? this.children.length;
      let range = end - beginIndex;
      let removed = [];
      if (range > 0 && range <= end) {
        for (let index = end - 1; index >= beginIndex; index--) {
          let child = this.children[index];
          if (child) {
            removed.push(child);
            child.parent = null;
          }
        }
        removeItems(this.children, beginIndex, range);
        let renderGroup = this.renderGroup || this.parentRenderGroup;
        if (renderGroup) {
          renderGroup.removeChildren(removed);
        }
        for (let i = 0; i < removed.length; ++i) {
          let removedChild = removed[i];
          removedChild.parentRenderLayer?.detach(removedChild);
          this.emit("childRemoved", removedChild, this, i);
          removed[i].emit("removed", this);
        }
        if (removed.length > 0) {
          this._didViewChangeTick++;
        }
        return removed;
      } else if (range === 0 && this.children.length === 0) return removed;
      throw new RangeError("removeChildren: numeric values are outside the acceptable range.");
    },
    removeChildAt(index) {
      let child = this.getChildAt(index);
      return this.removeChild(child);
    },
    getChildAt(index) {
      if (index < 0 || index >= this.children.length) throw new Error(`getChildAt: Index (${index}) does not exist.`);
      return this.children[index];
    },
    setChildIndex(child, index) {
      if (index < 0 || index >= this.children.length)
        throw new Error(`The index ${index} supplied is out of bounds ${this.children.length}`);
      this.getChildIndex(child);
      this.addChildAt(child, index);
    },
    getChildIndex(child) {
      let index = this.children.indexOf(child);
      if (index === -1) throw new Error("The supplied Container must be a child of the caller");
      return index;
    },
    addChildAt(child, targetIndex) {
      if (!this.allowChildren) {
        deprecation(v8_0_0, "addChildAt: Only Containers will be allowed to add children in v8.0.0");
      }
      let { children } = this;
      if (targetIndex < 0 || targetIndex > children.length)
        throw new Error(`${child}addChildAt: The index ${targetIndex} supplied is out of bounds ${children.length}`);
      let isChildOfThis = child.parent === this;
      if (child.parent) {
        let index = child.parent.children.indexOf(child);
        if (isChildOfThis) {
          if (index === targetIndex) return child;
          child.parent.children.splice(index, 1);
        } else child.removeFromParent();
      }
      if (targetIndex === children.length) {
        children.push(child);
      } else {
        children.splice(targetIndex, 0, child);
      }
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      if (this.sortableChildren) {
        this.sortDirty = true;
      }
      return isChildOfThis
        ? (renderGroup && (renderGroup.structureDidChange = true), child)
        : ((child.parent = this),
          (child.didChange = true),
          (child._updateFlags = 15),
          renderGroup && renderGroup.addChild(child),
          this.emit("childAdded", child, this, targetIndex),
          child.emit("added", this),
          child);
    },
    swapChildren(child, otherChild) {
      if (child === otherChild) return;
      let childIndex = this.getChildIndex(child);
      let otherChildIndex = this.getChildIndex(otherChild);
      this.children[childIndex] = otherChild;
      this.children[otherChildIndex] = child;
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      if (renderGroup) {
        renderGroup.structureDidChange = true;
      }
      this._didContainerChangeTick++;
    },
    removeFromParent() {
      this.parent?.removeChild(this);
    },
    reparentChild(...children) {
      return children.length === 1
        ? this.reparentChildAt(children[0], this.children.length)
        : (children.forEach((child) => this.reparentChildAt(child, this.children.length)), children[0]);
    },
    reparentChildAt(child, index) {
      if (child.parent === this) {
        this.setChildIndex(child, index);
        return child;
      }
      let childMatrix = child.worldTransform.clone();
      child.removeFromParent();
      this.addChildAt(child, index);
      let parentMatrix = this.worldTransform.clone();
      parentMatrix.invert();
      childMatrix.prepend(parentMatrix);
      child.setFromMatrix(childMatrix);
      return child;
    },
    replaceChild(oldChild, newChild) {
      oldChild.updateLocalTransform();
      this.addChildAt(newChild, this.getChildIndex(oldChild));
      newChild.setFromMatrix(oldChild.localTransform);
      newChild.updateLocalTransform();
      this.removeChild(oldChild);
    },
  };
});
