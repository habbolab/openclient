function attachComponent(context, component, identifiers) {
  context.attachComponent(component, identifiers);
  return component;
}
__name(attachComponent, "attachComponent");
function createWithPreloadedLibrary(getLibrary, create) {
  let library = getLibrary();
  if (library == null) throw new Error("Expected preloaded asset library to exist before component creation.");
  return create(library);
}
__name(createWithPreloadedLibrary, "createWithPreloadedLibrary");
