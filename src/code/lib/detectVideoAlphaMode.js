async function detectVideoAlphaMode() {
  videoAlphaModePromise ??
    (videoAlphaModePromise = (async () => {
      let context = DOMAdapter.get().createCanvas(1, 1).getContext("webgl");
      if (!context) return "premultiply-alpha-on-upload";
      let video = await new Promise((resolve) => {
        let element = document.createElement("video");
        element.onloadeddata = () => resolve(element);
        element.onerror = () => resolve(null);
        element.autoplay = false;
        element.crossOrigin = "anonymous";
        element.preload = "auto";
        element.src =
          "data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAHTEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHGTbuMU6uEElTDZ1OsggEXTbuMU6uEHFO7a1OsggG97AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmoCrXsYMPQkBNgIRMYXZmV0GETGF2ZkSJiEBEAAAAAAAAFlSua8yuAQAAAAAAAEPXgQFzxYgAAAAAAAAAAZyBACK1nIN1bmSIgQCGhVZfVlA5g4EBI+ODhAJiWgDglLCBArqBApqBAlPAgQFVsIRVuYEBElTDZ9Vzc9JjwItjxYgAAAAAAAAAAWfInEWjh0VOQ09ERVJEh49MYXZjIGxpYnZweC12cDlnyKJFo4hEVVJBVElPTkSHlDAwOjAwOjAwLjA0MDAwMDAwMAAAH0O2dcfngQCgwqGggQAAAIJJg0IAABAAFgA4JBwYSgAAICAAEb///4r+AAB1oZ2mm+6BAaWWgkmDQgAAEAAWADgkHBhKAAAgIABIQBxTu2uRu4+zgQC3iveBAfGCAXHwgQM=";
        element.load();
      });
      if (!video) return "premultiply-alpha-on-upload";
      let texture = context.createTexture();
      context.bindTexture(context.TEXTURE_2D, texture);
      let framebuffer = context.createFramebuffer();
      context.bindFramebuffer(context.FRAMEBUFFER, framebuffer);
      context.framebufferTexture2D(context.FRAMEBUFFER, context.COLOR_ATTACHMENT0, context.TEXTURE_2D, texture, 0);
      context.pixelStorei(context.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      context.pixelStorei(context.UNPACK_COLORSPACE_CONVERSION_WEBGL, context.NONE);
      context.texImage2D(context.TEXTURE_2D, 0, context.RGBA, context.RGBA, context.UNSIGNED_BYTE, video);
      let uint8Array = new Uint8Array(4);
      context.readPixels(0, 0, 1, 1, context.RGBA, context.UNSIGNED_BYTE, uint8Array);
      context.deleteFramebuffer(framebuffer);
      context.deleteTexture(texture);
      context.getExtension("WEBGL_lose_context")?.loseContext();
      return uint8Array[0] <= uint8Array[3] ? "premultiplied-alpha" : "premultiply-alpha-on-upload";
    })());
  return videoAlphaModePromise;
}
var videoAlphaModePromise;
var initDetectVideoAlphaMode = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(detectVideoAlphaMode, "detectVideoAlphaMode");
});
