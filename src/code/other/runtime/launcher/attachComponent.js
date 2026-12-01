function attachComponent(i, e, t) {
  i.attachComponent(e, t);
  return e;
}
__name(attachComponent, "attachComponent");
function createWithPreloadedLibrary(i, e) {
  let t = i();
  if (t == null) throw new Error("Expected preloaded asset library to exist before component creation.");
  return e(t);
}
__name(createWithPreloadedLibrary, "createWithPreloadedLibrary");
