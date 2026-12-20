function validateRenderables(renderGroup, renderPipes) {
  let { list: childrenRenderablesToUpdate } = renderGroup.childrenRenderablesToUpdate;
  let structureDidChange = false;
  for (let i = 0; i < renderGroup.childrenRenderablesToUpdate.index; i++) {
    let renderable = childrenRenderablesToUpdate[i];
    structureDidChange = renderPipes[renderable.renderPipeId].validateRenderable(renderable);
    if (structureDidChange) break;
  }
  renderGroup.structureDidChange = structureDidChange;
  return structureDidChange;
}
var initValidateRenderables = __esm(() => {
  "use strict";

  __name(validateRenderables, "validateRenderables");
});
