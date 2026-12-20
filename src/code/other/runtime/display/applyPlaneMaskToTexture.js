var applyPlaneMaskToTexture = class {
  static {
    __name(this, "applyPlaneMaskToTexture");
  }
  _pool = new TexturePoolClass();
  clear() {
    this._pool.clear();
  }
  applyMask(texture, maskTexture) {
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer == null) return false;
    if ("canvasContext" in applicationRenderer) {
      let renderTarget = applicationRenderer.renderTarget;
      let gpuRenderTarget = renderTarget.getGpuRenderTarget(renderTarget.getRenderTarget(texture));
      let maskGpuRenderTarget = renderTarget.getGpuRenderTarget(renderTarget.getRenderTarget(maskTexture));
      let imageData = gpuRenderTarget.context.getImageData(0, 0, gpuRenderTarget.width, gpuRenderTarget.height);
      let data = maskGpuRenderTarget.context.getImageData(0, 0, gpuRenderTarget.width, gpuRenderTarget.height).data;
      for (let i = 0; i < imageData.data.length; i += 4) {
        let alpha = imageData.data[i + 3];
        let maskAlpha = data[i + 3] / 255;
        imageData.data[i + 3] = alpha + maskAlpha * (Math.min(alpha, data[i]) - alpha);
      }
      gpuRenderTarget.context.putImageData(imageData, 0, 0);
      texture.source.update();
      return true;
    }
    let optimalTexture = this._pool.getOptimalTexture({
      width: texture.width,
      height: texture.height,
      resolution: texture.source.resolution,
      scaleMode: "nearest",
    });
    let maskFilter = null;
    let sourceSprite = null;
    let outputSprite = null;
    try {
      maskFilter = new RoomPlaneMaskCombineFilter(maskTexture);
      sourceSprite = new Sprite(texture);
      sourceSprite.filters = [maskFilter];
      applicationRenderer.render({ container: sourceSprite, target: optimalTexture, clear: true });
      outputSprite = new Sprite(optimalTexture);
      applicationRenderer.render({ container: outputSprite, target: texture, clear: true });
      return true;
    } finally {
      if (sourceSprite != null) {
        sourceSprite.filters = null;
        sourceSprite.destroy();
      }
      outputSprite?.destroy();
      maskFilter?.destroy();
      this._pool.returnTexture(optimalTexture);
    }
  }
};
