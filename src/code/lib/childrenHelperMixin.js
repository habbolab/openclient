var childrenHelperMixin;
var initChildrenHelperMixin = __esm(() => {
  "use strict";

  initRemoveItems();
  initDeprecation();
  childrenHelperMixin = {
    allowChildren: true,
    removeChildren(i = 0, e) {
      let t = e ?? this.children.length;
      let r = t - i;
      let a = [];
      if (r > 0 && r <= t) {
        for (let o = t - 1; o >= i; o--) {
          let d = this.children[o];
          if (d) {
            a.push(d);
            d.parent = null;
          }
        }
        removeItems(this.children, i, t);
        let renderGroup = this.renderGroup || this.parentRenderGroup;
        if (renderGroup) {
          renderGroup.removeChildren(a);
        }
        for (let i = 0; i < a.length; ++i) {
          let d = a[i];
          d.parentRenderLayer?.detach(d);
          this.emit("childRemoved", d, this, i);
          a[i].emit("removed", this);
        }
        if (a.length > 0) {
          this._didViewChangeTick++;
        }
        return a;
      } else if (r === 0 && this.children.length === 0) return a;
      throw new RangeError("removeChildren: numeric values are outside the acceptable range.");
    },
    removeChildAt(i) {
      let e = this.getChildAt(i);
      return this.removeChild(e);
    },
    getChildAt(i) {
      if (i < 0 || i >= this.children.length) throw new Error(`getChildAt: Index (${i}) does not exist.`);
      return this.children[i];
    },
    setChildIndex(i, e) {
      if (e < 0 || e >= this.children.length)
        throw new Error(`The index ${e} supplied is out of bounds ${this.children.length}`);
      this.getChildIndex(i);
      this.addChildAt(i, e);
    },
    getChildIndex(i) {
      let index = this.children.indexOf(i);
      if (index === -1) throw new Error("The supplied Container must be a child of the caller");
      return index;
    },
    addChildAt(i, e) {
      if (!this.allowChildren) {
        deprecation(v8_0_0, "addChildAt: Only Containers will be allowed to add children in v8.0.0");
      }
      let { children: t } = this;
      if (e < 0 || e > t.length)
        throw new Error(`${i}addChildAt: The index ${e} supplied is out of bounds ${t.length}`);
      let r = i.parent === this;
      if (i.parent) {
        let index = i.parent.children.indexOf(i);
        if (r) {
          if (index === e) return i;
          i.parent.children.splice(index, 1);
        } else i.removeFromParent();
      }
      if (e === t.length) {
        t.push(i);
      } else {
        t.splice(e, 0, i);
      }
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      if (this.sortableChildren) {
        this.sortDirty = true;
      }
      return r
        ? (renderGroup && (renderGroup.structureDidChange = true), i)
        : ((i.parent = this),
          (i.didChange = true),
          (i._updateFlags = 15),
          renderGroup && renderGroup.addChild(i),
          this.emit("childAdded", i, this, e),
          i.emit("added", this),
          i);
    },
    swapChildren(i, e) {
      if (i === e) return;
      let childIndex = this.getChildIndex(i);
      let childIndex2 = this.getChildIndex(e);
      this.children[childIndex] = e;
      this.children[childIndex2] = i;
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      if (renderGroup) {
        renderGroup.structureDidChange = true;
      }
      this._didContainerChangeTick++;
    },
    removeFromParent() {
      this.parent?.removeChild(this);
    },
    reparentChild(...i) {
      return i.length === 1
        ? this.reparentChildAt(i[0], this.children.length)
        : (i.forEach((e) => this.reparentChildAt(e, this.children.length)), i[0]);
    },
    reparentChildAt(i, e) {
      if (i.parent === this) {
        this.setChildIndex(i, e);
        return i;
      }
      let t = i.worldTransform.clone();
      i.removeFromParent();
      this.addChildAt(i, e);
      let r = this.worldTransform.clone();
      r.invert();
      t.prepend(r);
      i.setFromMatrix(t);
      return i;
    },
    replaceChild(i, e) {
      i.updateLocalTransform();
      this.addChildAt(e, this.getChildIndex(i));
      e.setFromMatrix(i.localTransform);
      e.updateLocalTransform();
      this.removeChild(i);
    },
  };
});
