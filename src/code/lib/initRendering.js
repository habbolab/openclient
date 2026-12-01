var initRendering = __esm(() => {
  "use strict";

  initExtensions();
  initAlphaMask();
  initColorMask();
  initStencilMask();
  initBufferImageSource();
  initCanvasSource();
  initImageSource();
  initVideoSource();
  initTextureFrom();
  extensions.add(AlphaMask, ColorMask, StencilMask, VideoSourceExport, ImageSource, CanvasSource, BufferImageSource);
});
