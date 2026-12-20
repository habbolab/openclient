var BrowserAdapter;
var initBrowserAdapter = __esm(() => {
  "use strict";

  BrowserAdapter = {
    createCanvas: __name((i, e) => {
      let element = document.createElement("canvas");
      element.width = i;
      element.height = e;
      return element;
    }, "createCanvas"),
    createImage: __name(() => new Image(), "createImage"),
    getCanvasRenderingContext2D: __name(() => CanvasRenderingContext2D, "getCanvasRenderingContext2D"),
    getWebGLRenderingContext: __name(() => WebGLRenderingContext, "getWebGLRenderingContext"),
    getNavigator: __name(() => navigator, "getNavigator"),
    getBaseUrl: __name(() => document.baseURI ?? window.location.href, "getBaseUrl"),
    getFontFaceSet: __name(() => document.fonts, "getFontFaceSet"),
    fetch: __name((i, e) => fetch(i, e), "fetch"),
    parseXML: __name((i) => new DOMParser().parseFromString(i, "text/xml"), "parseXML"),
  };
});
