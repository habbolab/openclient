function validateRenderables(i, e) {
  let { list: childrenRenderablesToUpdate } = i.childrenRenderablesToUpdate;
  let r = false;
  for (let a = 0; a < i.childrenRenderablesToUpdate.index; a++) {
    let s = childrenRenderablesToUpdate[a];
    r = e[s.renderPipeId].validateRenderable(s);
    if (r) break;
  }
  i.structureDidChange = r;
  return r;
}
var initValidateRenderables = __esm(() => {
  "use strict";

  __name(validateRenderables, "validateRenderables");
});
