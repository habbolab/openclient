function attachResource(i, e) {
  if (!i.on) return;
  let t = resourceGroupMap.get(i);
  if (!t) {
    let r = new Set();
    let a = __name((s) => {
      let o = Array.from(r);
      if (s.destroyed) {
        i.off("change", a);
        resourceGroupMap.delete(i);
        r.clear();
      }
      for (let d of o) d.onResourceChange(s);
    }, "onChange");
    t = { groups: r, onChange: a };
    resourceGroupMap.set(i, t);
    i.on("change", a);
  }
  t.groups.add(e);
}
function detachResource(i, e) {
  let t = resourceGroupMap.get(i);
  if (t) {
    t.groups.delete(e);
    if (t.groups.size === 0) {
      i.off("change", t.onChange);
      resourceGroupMap.delete(i);
    }
  }
}
function getTextureBatchBindGroup(i, e, t) {
  let r = Object.create(null);
  let a = new Map();
  let s = 0;
  for (let d = 0; d < t; d++) {
    let c = d < e ? i[d] : Texture.EMPTY.source;
    r[s++] = c.source;
    r[s++] = c.style;
    if (d < e) {
      a.set(c.source, (a.get(c.source) || 0) + 1);
      a.set(c.style, (a.get(c.style) || 0) + 1);
    }
  }
  if (e < t) {
    let d = Texture.EMPTY.source;
    a.set(d, (a.get(d) || 0) + t - e);
    a.set(d.style, (a.get(d.style) || 0) + t - e);
  }
  return new TextureBatchBindGroup(r, a);
}
var resourceGroupMap;
var TextureBatchBindGroup;
var initTextureBatchBindGroup = __esm(() => {
  "use strict";

  initBindGroup();
  initTexture();
  resourceGroupMap = new WeakMap();
  __name(attachResource, "attachResource");
  __name(detachResource, "detachResource");
  TextureBatchBindGroup = class extends BindGroup {
    static {
      __name(this, "TextureBatchBindGroup");
    }
    constructor(e, t) {
      super();
      this.resources = e;
      this._resourceCounts = t;
      for (let r of t.keys()) attachResource(r, this);
    }
    setResource(e, t) {
      let r = this.resources[t];
      if (e === r) return;
      let a = this._resourceCounts;
      if (r) {
        let s = a.get(r);
        if (s > 1) {
          a.set(r, s - 1);
        } else {
          a.delete(r);
          detachResource(r, this);
        }
      }
      if (e) {
        let s = a.get(e) || 0;
        a.set(e, s + 1);
        if (s === 0) {
          attachResource(e, this);
        }
      }
      this.resources[t] = e;
      this._dirty = true;
    }
    _touch(e) {
      for (let t of this._resourceCounts.keys()) t._gcLastUsed = e;
    }
    onResourceChange(e) {
      super.onResourceChange(e);
      if (e.destroyed) {
        this._resourceCounts.delete(e);
      }
    }
    destroy() {
      for (let e of this._resourceCounts.keys()) detachResource(e, this);
      this._resourceCounts.clear();
      this.resources = null;
    }
  };
  __name(getTextureBatchBindGroup, "getTextureBatchBindGroup");
});
