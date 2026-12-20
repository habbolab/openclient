async function loadEnvironmentExtensions(i) {
  if (!i)
    for (let i = 0; i < environments.length; i++) {
      let t = environments[i];
      if (t.value.test()) {
        await t.value.load();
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
