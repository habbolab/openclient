async function detectVideoAlphaMode() {
  videoAlphaModePromise ??
    (videoAlphaModePromise = (async () => {
      let e = DOMAdapter.get().createCanvas(1, 1).getContext("webgl");
      if (!e) return "premultiply-alpha-on-upload";
      let t = await new Promise((o) => {
        let d = document.createElement("video");
        d.onloadeddata = () => o(d);
        d.onerror = () => o(null);
        d.autoplay = false;
        d.crossOrigin = "anonymous";
        d.preload = "auto";
        d.src =
          "data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAHTEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHGTbuMU6uEElTDZ1OsggEXTbuMU6uEHFO7a1OsggG97AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmoCrXsYMPQkBNgIRMYXZmV0GETGF2ZkSJiEBEAAAAAAAAFlSua8yuAQAAAAAAAEPXgQFzxYgAAAAAAAAAAZyBACK1nIN1bmSIgQCGhVZfVlA5g4EBI+ODhAJiWgDglLCBArqBApqBAlPAgQFVsIRVuYEBElTDZ9Vzc9JjwItjxYgAAAAAAAAAAWfInEWjh0VOQ09ERVJEh49MYXZjIGxpYnZweC12cDlnyKJFo4hEVVJBVElPTkSHlDAwOjAwOjAwLjA0MDAwMDAwMAAAH0O2dcfngQCgwqGggQAAAIJJg0IAABAAFgA4JBwYSgAAICAAEb///4r+AAB1oZ2mm+6BAaWWgkmDQgAAEAAWADgkHBhKAAAgIABIQBxTu2uRu4+zgQC3iveBAfGCAXHwgQM=";
        d.load();
      });
      if (!t) return "premultiply-alpha-on-upload";
      let r = e.createTexture();
      e.bindTexture(e.TEXTURE_2D, r);
      let a = e.createFramebuffer();
      e.bindFramebuffer(e.FRAMEBUFFER, a);
      e.framebufferTexture2D(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0, e.TEXTURE_2D, r, 0);
      e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL, e.NONE);
      e.texImage2D(e.TEXTURE_2D, 0, e.RGBA, e.RGBA, e.UNSIGNED_BYTE, t);
      let s = new Uint8Array(4);
      e.readPixels(0, 0, 1, 1, e.RGBA, e.UNSIGNED_BYTE, s);
      e.deleteFramebuffer(a);
      e.deleteTexture(r);
      e.getExtension("WEBGL_lose_context")?.loseContext();
      return s[0] <= s[3] ? "premultiplied-alpha" : "premultiply-alpha-on-upload";
    })());
  return videoAlphaModePromise;
}
var videoAlphaModePromise;
var initDetectVideoAlphaMode = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(detectVideoAlphaMode, "detectVideoAlphaMode");
});
