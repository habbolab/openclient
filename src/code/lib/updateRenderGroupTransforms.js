function updateRenderGroupTransforms(renderGroup, updateChildren = false) {
  updateRenderGroupTransform(renderGroup);
  let childrenToUpdate = renderGroup.childrenToUpdate;
  let updateTick = renderGroup.updateTick++;
  for (let depthKey in childrenToUpdate) {
    let depth = Number(depthKey);
    let entry = childrenToUpdate[depthKey];
    let list = entry.list;
    let index = entry.index;
    for (let i = 0; i < index; i++) {
      let child = list[i];
      if (child.parentRenderGroup === renderGroup && child.relativeRenderGroupDepth === depth) {
        updateTransformAndChildren(child, updateTick, 0);
      }
    }
    clearList(list, index);
    entry.index = 0;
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
function updateTransformAndChildren(container, updateTick, updateFlags) {
  if (updateTick === container.updateTick) return;
  container.updateTick = updateTick;
  container.didChange = false;
  let localTransform = container.localTransform;
  container.updateLocalTransform();
  let parent = container.parent;
  if (parent && !parent.renderGroup) {
    updateFlags |= container._updateFlags;
    container.relativeGroupTransform.appendFrom(localTransform, parent.relativeGroupTransform);
    if (updateFlags & updateColorBlendVisibilityFlags) {
      updateColorBlendVisibility(container, parent, updateFlags);
    }
  } else {
    updateFlags = container._updateFlags;
    container.relativeGroupTransform.copyFrom(localTransform);
    if (updateFlags & updateColorBlendVisibilityFlags) {
      updateColorBlendVisibility(container, tempContainer, updateFlags);
    }
  }
  if (!container.renderGroup) {
    let children = container.children;
    let length = children.length;
    for (let i = 0; i < length; i++) updateTransformAndChildren(children[i], updateTick, updateFlags);
    let parentRenderGroup = container.parentRenderGroup;
    let renderable = container;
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
