var BrowserAdapter;
var initBrowserAdapter = __esm(() => {
  "use strict";

  BrowserAdapter = {
    createCanvas: __name((width, height) => {
      let element = document.createElement("canvas");
      element.width = width;
      element.height = height;
      return element;
    }, "createCanvas"),
    createImage: __name(() => new Image(), "createImage"),
    getCanvasRenderingContext2D: __name(() => CanvasRenderingContext2D, "getCanvasRenderingContext2D"),
    getWebGLRenderingContext: __name(() => WebGLRenderingContext, "getWebGLRenderingContext"),
    getNavigator: __name(() => navigator, "getNavigator"),
    getBaseUrl: __name(() => document.baseURI ?? window.location.href, "getBaseUrl"),
    getFontFaceSet: __name(() => document.fonts, "getFontFaceSet"),
    fetch: __name((input, init) => fetch(input, init), "fetch"),
    parseXML: __name((xml) => new DOMParser().parseFromString(xml, "text/xml"), "parseXML"),
  };
});
