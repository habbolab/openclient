var initEvents = __esm(() => {
  "use strict";

  initExtensions();
  initContainer();
  initEventSystem();
  initFederatedContainer();
  extensions.add(EventSystemExport);
  extensions.mixin(Container, FederatedContainer);
});
