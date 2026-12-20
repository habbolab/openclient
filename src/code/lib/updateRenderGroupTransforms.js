function updateRenderGroupTransforms(i, e = false) {
  updateRenderGroupTransform(i);
  let childrenToUpdate = i.childrenToUpdate;
  let r = i.updateTick++;
  for (let a in childrenToUpdate) {
    let s = Number(a);
    let o = childrenToUpdate[a];
    let list = o.list;
    let index = o.index;
    for (let f = 0; f < index; f++) {
      let l = list[f];
      if (l.parentRenderGroup === i && l.relativeRenderGroupDepth === s) {
        updateTransformAndChildren(l, r, 0);
      }
    }
    clearList(list, index);
    o.index = 0;
  }
  if (e)
    for (let a = 0; a < i.renderGroupChildren.length; a++) updateRenderGroupTransforms(i.renderGroupChildren[a], e);
}
function updateRenderGroupTransform(i) {
  let root = i.root;
  let t;
  if (i.renderGroupParent) {
    let renderGroupParent = i.renderGroupParent;
    i.worldTransform.appendFrom(root.relativeGroupTransform, renderGroupParent.worldTransform);
    i.worldColor = multiplyColors(root.groupColor, renderGroupParent.worldColor);
    t = root.groupAlpha * renderGroupParent.worldAlpha;
  } else {
    i.worldTransform.copyFrom(root.localTransform);
    i.worldColor = root.localColor;
    t = root.localAlpha;
  }
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  i.worldAlpha = t;
  i.worldColorAlpha = i.worldColor + (((t * 255) | 0) << 24);
}
function updateTransformAndChildren(i, e, t) {
  if (e === i.updateTick) return;
  i.updateTick = e;
  i.didChange = false;
  let localTransform = i.localTransform;
  i.updateLocalTransform();
  let parent = i.parent;
  if (parent && !parent.renderGroup) {
    t |= i._updateFlags;
    i.relativeGroupTransform.appendFrom(localTransform, parent.relativeGroupTransform);
    if (t & updateColorBlendVisibilityFlags) {
      updateColorBlendVisibility(i, parent, t);
    }
  } else {
    t = i._updateFlags;
    i.relativeGroupTransform.copyFrom(localTransform);
    if (t & updateColorBlendVisibilityFlags) {
      updateColorBlendVisibility(i, tempContainer, t);
    }
  }
  if (!i.renderGroup) {
    let children = i.children;
    let length = children.length;
    for (let i = 0; i < length; i++) updateTransformAndChildren(children[i], e, t);
    let parentRenderGroup = i.parentRenderGroup;
    let c = i;
    if (c.renderPipeId && !parentRenderGroup.structureDidChange) {
      parentRenderGroup.updateRenderable(c);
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
