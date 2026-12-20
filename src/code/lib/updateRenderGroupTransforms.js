function updateRenderGroupTransforms(renderGroup, updateChildren = false) {
  updateRenderGroupTransform(renderGroup);
  let childrenToUpdate = renderGroup.childrenToUpdate;
  let updateTick = renderGroup.updateTick++;
  for (let a in childrenToUpdate) {
    let s = Number(a);
    let o = childrenToUpdate[a];
    let list = o.list;
    let index = o.index;
    for (let i = 0; i < index; i++) {
      let l = list[i];
      if (l.parentRenderGroup === renderGroup && l.relativeRenderGroupDepth === s) {
        updateTransformAndChildren(l, updateTick, 0);
      }
    }
    clearList(list, index);
    o.index = 0;
  }
  if (updateChildren)
    for (let i = 0; i < renderGroup.renderGroupChildren.length; i++)
      updateRenderGroupTransforms(renderGroup.renderGroupChildren[i], updateChildren);
}
function updateRenderGroupTransform(renderGroup) {
  let root = renderGroup.root;
  let alpha;
  if (renderGroup.renderGroupParent) {
    let renderGroupParent = renderGroup.renderGroupParent;
    renderGroup.worldTransform.appendFrom(root.relativeGroupTransform, renderGroupParent.worldTransform);
    renderGroup.worldColor = multiplyColors(root.groupColor, renderGroupParent.worldColor);
    alpha = root.groupAlpha * renderGroupParent.worldAlpha;
  } else {
    renderGroup.worldTransform.copyFrom(root.localTransform);
    renderGroup.worldColor = root.localColor;
    alpha = root.localAlpha;
  }
  alpha = alpha < 0 ? 0 : alpha > 1 ? 1 : alpha;
  renderGroup.worldAlpha = alpha;
  renderGroup.worldColorAlpha = renderGroup.worldColor + (((alpha * 255) | 0) << 24);
}
function updateTransformAndChildren(i, updateTick, updateFlags) {
  if (updateTick === i.updateTick) return;
  i.updateTick = updateTick;
  i.didChange = false;
  let localTransform = i.localTransform;
  i.updateLocalTransform();
  let parent = i.parent;
  if (parent && !parent.renderGroup) {
    updateFlags |= i._updateFlags;
    i.relativeGroupTransform.appendFrom(localTransform, parent.relativeGroupTransform);
    if (updateFlags & updateColorBlendVisibilityFlags) {
      updateColorBlendVisibility(i, parent, updateFlags);
    }
  } else {
    updateFlags = i._updateFlags;
    i.relativeGroupTransform.copyFrom(localTransform);
    if (updateFlags & updateColorBlendVisibilityFlags) {
      updateColorBlendVisibility(i, tempContainer, updateFlags);
    }
  }
  if (!i.renderGroup) {
    let children = i.children;
    let length = children.length;
    for (let i = 0; i < length; i++) updateTransformAndChildren(children[i], updateTick, updateFlags);
    let parentRenderGroup = i.parentRenderGroup;
    let renderable = i;
    if (renderable.renderPipeId && !parentRenderGroup.structureDidChange) {
      parentRenderGroup.updateRenderable(renderable);
    }
  }
}
function updateColorBlendVisibility(container, parent, updateFlags) {
  if (updateFlags & UPDATE_COLOR) {
    container.groupColor = multiplyColors(container.localColor, parent.groupColor);
    let alpha = container.localAlpha * parent.groupAlpha;
    alpha = alpha < 0 ? 0 : alpha > 1 ? 1 : alpha;
    container.groupAlpha = alpha;
    container.groupColorAlpha = container.groupColor + (((alpha * 255) | 0) << 24);
  }
  if (updateFlags & UPDATE_BLEND) {
    container.groupBlendMode =
      container.localBlendMode === "inherit" ? parent.groupBlendMode : container.localBlendMode;
  }
  if (updateFlags & UPDATE_VISIBLE) {
    container.globalDisplayStatus = container.localDisplayStatus & parent.globalDisplayStatus;
  }
  container._updateFlags = 0;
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
