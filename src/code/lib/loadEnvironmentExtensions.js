async function loadEnvironmentExtensions(i) {
  if (!i)
    for (let e = 0; e < environments.length; e++) {
      let t = environments[e];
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
