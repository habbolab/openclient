function sayHello(type) {
  if (!saidHello) {
    if (DOMAdapter.get().getNavigator().userAgent.toLowerCase().indexOf("chrome") > -1) {
      let args = [
        `%c  %c  %c  %c  %c PixiJS %c v${VERSION} (${type}) http://www.pixijs.com/

`,
        "background: #E72264; padding:5px 0;",
        "background: #6CA2EA; padding:5px 0;",
        "background: #B5D33D; padding:5px 0;",
        "background: #FED23F; padding:5px 0;",
        "color: #FFFFFF; background: #E72264; padding:5px 0;",
        "color: #E72264; background: #FFFFFF; padding:5px 0;",
      ];
    } else globalThis.console;
    saidHello = true;
  }
}
var saidHello;
var initSayHello = __esm(() => {
  "use strict";

  initDOMAdapter();
  initVersion();
  saidHello = false;
  __name(sayHello, "sayHello");
});
