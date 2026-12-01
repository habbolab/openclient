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
        let s = this.renderGroup || this.parentRenderGroup;
        if (s) {
          s.removeChildren(a);
        }
        for (let o = 0; o < a.length; ++o) {
          let d = a[o];
          d.parentRenderLayer?.detach(d);
          this.emit("childRemoved", d, this, o);
          a[o].emit("removed", this);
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
      let e = this.children.indexOf(i);
      if (e === -1) throw new Error("The supplied Container must be a child of the caller");
      return e;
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
        let s = i.parent.children.indexOf(i);
        if (r) {
          if (s === e) return i;
          i.parent.children.splice(s, 1);
        } else i.removeFromParent();
      }
      if (e === t.length) {
        t.push(i);
      } else {
        t.splice(e, 0, i);
      }
      let a = this.renderGroup || this.parentRenderGroup;
      if (this.sortableChildren) {
        this.sortDirty = true;
      }
      return r
        ? (a && (a.structureDidChange = true), i)
        : ((i.parent = this),
          (i.didChange = true),
          (i._updateFlags = 15),
          a && a.addChild(i),
          this.emit("childAdded", i, this, e),
          i.emit("added", this),
          i);
    },
    swapChildren(i, e) {
      if (i === e) return;
      let t = this.getChildIndex(i);
      let r = this.getChildIndex(e);
      this.children[t] = e;
      this.children[r] = i;
      let a = this.renderGroup || this.parentRenderGroup;
      if (a) {
        a.structureDidChange = true;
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
