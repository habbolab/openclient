function updateRenderGroupTransforms(i, e = false) {
  updateRenderGroupTransform(i);
  let t = i.childrenToUpdate;
  let r = i.updateTick++;
  for (let a in t) {
    let s = Number(a);
    let o = t[a];
    let d = o.list;
    let c = o.index;
    for (let f = 0; f < c; f++) {
      let l = d[f];
      if (l.parentRenderGroup === i && l.relativeRenderGroupDepth === s) {
        updateTransformAndChildren(l, r, 0);
      }
    }
    clearList(d, c);
    o.index = 0;
  }
  if (e)
    for (let a = 0; a < i.renderGroupChildren.length; a++) updateRenderGroupTransforms(i.renderGroupChildren[a], e);
}
function updateRenderGroupTransform(i) {
  let e = i.root;
  let t;
  if (i.renderGroupParent) {
    let r = i.renderGroupParent;
    i.worldTransform.appendFrom(e.relativeGroupTransform, r.worldTransform);
    i.worldColor = multiplyColors(e.groupColor, r.worldColor);
    t = e.groupAlpha * r.worldAlpha;
  } else {
    i.worldTransform.copyFrom(e.localTransform);
    i.worldColor = e.localColor;
    t = e.localAlpha;
  }
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  i.worldAlpha = t;
  i.worldColorAlpha = i.worldColor + (((t * 255) | 0) << 24);
}
function updateTransformAndChildren(i, e, t) {
  if (e === i.updateTick) return;
  i.updateTick = e;
  i.didChange = false;
  let r = i.localTransform;
  i.updateLocalTransform();
  let a = i.parent;
  if (a && !a.renderGroup) {
    t |= i._updateFlags;
    i.relativeGroupTransform.appendFrom(r, a.relativeGroupTransform);
    if (t & updateColorBlendVisibilityFlags) {
      updateColorBlendVisibility(i, a, t);
    }
  } else {
    t = i._updateFlags;
    i.relativeGroupTransform.copyFrom(r);
    if (t & updateColorBlendVisibilityFlags) {
      updateColorBlendVisibility(i, tempContainer, t);
    }
  }
  if (!i.renderGroup) {
    let s = i.children;
    let o = s.length;
    for (let f = 0; f < o; f++) updateTransformAndChildren(s[f], e, t);
    let d = i.parentRenderGroup;
    let c = i;
    if (c.renderPipeId && !d.structureDidChange) {
      d.updateRenderable(c);
    }
  }
}
function updateColorBlendVisibility(i, e, t) {
  if (t & UPDATE_COLOR) {
    i.groupColor = multiplyColors(i.localColor, e.groupColor);
    let r = i.localAlpha * e.groupAlpha;
    r = r < 0 ? 0 : r > 1 ? 1 : r;
    i.groupAlpha = r;
    i.groupColorAlpha = i.groupColor + (((r * 255) | 0) << 24);
  }
  if (t & UPDATE_BLEND) {
    i.groupBlendMode = i.localBlendMode === "inherit" ? e.groupBlendMode : i.localBlendMode;
  }
  if (t & UPDATE_VISIBLE) {
    i.globalDisplayStatus = i.localDisplayStatus & e.globalDisplayStatus;
  }
  i._updateFlags = 0;
}
var tempContainer;
var updateColorBlendVisibilityFlags;
var initUpdateRenderGroupTransforms = __esm(() => {
  "use strict";

  initContainer();
  initClearList();
  initMultiplyColors();
  tempContainer = new Container();
  updateColorBlendVisibilityFlags = UPDATE_VISIBLE | UPDATE_COLOR | UPDATE_BLEND;
  __name(updateRenderGroupTransforms, "updateRenderGroupTransforms");
  __name(updateRenderGroupTransform, "updateRenderGroupTransform");
  __name(updateTransformAndChildren, "updateTransformAndChildren");
  __name(updateColorBlendVisibility, "updateColorBlendVisibility");
});
