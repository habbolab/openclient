var initAccessibility = __esm(() => {
  "use strict";

  initExtensions();
  initContainer();
  initAccessibilitySystem();
  initAccessibilityTarget();
  extensions.add(AccessibilitySystemExport);
  extensions.mixin(Container, accessibilityTarget);
});
