async function loadEnvironmentExtensions(skipImports) {
  if (!skipImports)
    for (let i = 0; i < environments.length; i++) {
      let environment = environments[i];
      if (environment.value.test()) {
        await environment.value.load();
        return;
      }
    }
}
var environments;
var initLoadEnvironmentExtensions = __esm(() => {
  "use strict";

  initExtensions();
  environments = [];
  extensions.handleByNamedList(ExtensionType.Environment, environments);
  __name(loadEnvironmentExtensions, "loadEnvironmentExtensions");
});
