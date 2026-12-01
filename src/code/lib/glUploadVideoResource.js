var __i_r;
var glUploadVideoResource;
var initGlUploadVideoResource = __esm(() => {
  "use strict";

  initIsSafari();
  initGlUploadImageResource();
  __i_r = isSafari();
  glUploadVideoResource = {
    id: "video",
    upload(i, e, t, r, a, s = __i_r) {
      if (!i.isValid) {
        let o = a ?? e.target;
        t.texImage2D(o, 0, e.internalFormat, 1, 1, 0, e.format, e.type, null);
        return;
      }
      ___ne.upload(i, e, t, r, a, s);
    },
  };
});
