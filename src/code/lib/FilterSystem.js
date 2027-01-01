var quadGeometry;
var FilterData;
var FilterSystem;
var initFilterSystem = __esm(() => {
  "use strict";

  initExtensions();
  initPassthroughFilter();
  initMatrix();
  initBindGroup();
  initGeometry();
  initUniformGroup();
  initTexture();
  initTexturePool();
  initRendererType();
  initBounds();
  initGetGlobalRenderableBounds();
  initWarn();
  quadGeometry = new Geometry({
    attributes: {
      aPosition: { buffer: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), format: "float32x2", stride: 8, offset: 0 },
    },
    indexBuffer: new Uint32Array([0, 1, 2, 0, 2, 3]),
  });
  FilterData = class {
    static {
      __name(this, "FilterData");
    }
    constructor() {
      this.skip = false;
      this.inputTexture = null;
      this.backTexture = null;
      this.filters = null;
      this.bounds = new Bounds();
      this.container = null;
      this.blendRequired = false;
      this.outputRenderSurface = null;
      this.firstEnabledIndex = -1;
      this.lastEnabledIndex = -1;
    }
  };
  FilterSystem = class {
    static {
      __name(this, "FilterSystem");
    }
    constructor(renderer) {
      this._filterStackIndex = 0;
      this._filterStack = [];
      this._filterGlobalUniforms = new UniformGroupExport({
        uInputSize: { value: new Float32Array(4), type: "vec4<f32>" },
        uInputPixel: { value: new Float32Array(4), type: "vec4<f32>" },
        uInputClamp: { value: new Float32Array(4), type: "vec4<f32>" },
        uOutputFrame: { value: new Float32Array(4), type: "vec4<f32>" },
        uGlobalFrame: { value: new Float32Array(4), type: "vec4<f32>" },
        uOutputTexture: { value: new Float32Array(4), type: "vec4<f32>" },
      });
      this._globalFilterBindGroup = new BindGroup({});
      this.renderer = renderer;
    }
    init() {
      TexturePool.on("evict", this._unbindPassTextures, this);
    }
    get activeBackTexture() {
      return this._activeFilterData?.backTexture;
    }
    push(instruction) {
      let renderer = this.renderer;
      let filters = instruction.filterEffect.filters;
      let filterData = this._pushFilterData();
      filterData.skip = false;
      filterData.filters = filters;
      filterData.container = instruction.container;
      filterData.outputRenderSurface = renderer.renderTarget.renderSurface;
      let source = renderer.renderTarget.renderTarget.colorTexture.source;
      let resolution = source.resolution;
      let antialias = source.antialias;
      if (filters.every((filter) => !filter.enabled)) {
        filterData.skip = true;
        return;
      }
      let bounds = filterData.bounds;
      this._calculateFilterArea(instruction, bounds);
      this._calculateFilterBounds(filterData, renderer.renderTarget.rootViewPort, antialias, resolution, 1);
      if (filterData.skip) return;
      let previousFilterData = this._getPreviousFilterData();
      this._setupFilterTextures(filterData, bounds, renderer, previousFilterData);
    }
    generateFilteredTexture({ texture, filters }) {
      if (filters.every((filter) => !filter.enabled)) return texture;
      let filterData = this._pushFilterData();
      this._activeFilterData = filterData;
      filterData.skip = false;
      filterData.filters = filters;
      let source = texture.source;
      let resolution = source.resolution;
      let antialias = source.antialias;
      let bounds = filterData.bounds;
      bounds.clear();
      bounds.addRect(texture.frame);
      this._calculateFilterBounds(filterData, bounds.rectangle, antialias, resolution, 0);
      if (filterData.skip) {
        this._popFilterData();
        return texture;
      }
      filterData.outputRenderSurface = TexturePool.getOptimalTexture({
        width: bounds.width,
        height: bounds.height,
        resolution: filterData.resolution,
        antialias: filterData.antialias,
      });
      filterData.backTexture = Texture.EMPTY;
      filterData.inputTexture = texture;
      this.renderer.renderTarget.finishRenderPass();
      this._applyFiltersToTexture(filterData, true);
      this._unbindPassTextures();
      let outputRenderSurface = filterData.outputRenderSurface;
      outputRenderSurface.source.alphaMode = "premultiplied-alpha";
      this._popFilterData();
      return outputRenderSurface;
    }
    pop() {
      let renderer = this.renderer;
      let filterData = this._popFilterData();
      if (!filterData.skip) {
        renderer.globalUniforms.pop();
        renderer.renderTarget.finishRenderPass();
        this._activeFilterData = filterData;
        this._applyFiltersToTexture(filterData, false);
        if (filterData.blendRequired) {
          TexturePool.returnTexture(filterData.backTexture);
        }
        TexturePool.returnTexture(filterData.inputTexture);
      }
    }
    getBackTexture(renderTarget, bounds, previousBounds) {
      let { _resolution: source, format: source2 } = renderTarget.colorTexture.source;
      let optimalTexture = TexturePool.getOptimalTexture({
        width: bounds.width,
        height: bounds.height,
        resolution: source,
        format: source2,
      });
      return this._copyBackTexture(renderTarget, optimalTexture, bounds, previousBounds);
    }
    _copyBackTexture(renderTarget, backTexture, bounds, previousBounds) {
      let resolution = backTexture.source._resolution;
      let offsetX = bounds.minX;
      let offsetY = bounds.minY;
      if (previousBounds) {
        offsetX -= previousBounds.minX;
        offsetY -= previousBounds.minY;
      }
      offsetX = Math.floor(offsetX * resolution + 1e-6);
      offsetY = Math.floor(offsetY * resolution + 1e-6);
      let pixelWidth = Math.min(Math.ceil(bounds.width * resolution), backTexture.source.pixelWidth);
      let pixelHeight = Math.min(Math.ceil(bounds.height * resolution), backTexture.source.pixelHeight);
      this.renderer.renderTarget.copyToTexture(
        renderTarget,
        backTexture,
        { x: offsetX, y: offsetY },
        { width: pixelWidth, height: pixelHeight },
        { x: 0, y: 0 },
      );
      return backTexture;
    }
    applyFilter(filter, input, output, clearMode) {
      let renderer = this.renderer;
      let activeFilterData = this._activeFilterData;
      let isFinalTarget = activeFilterData.outputRenderSurface === output;
      let closestFilterData = this._findClosestFilterData();
      let resolution = closestFilterData
        ? closestFilterData.inputTexture.source._resolution
        : renderer.renderTarget.rootRenderTarget.colorTexture.source._resolution;
      let offsetX = 0;
      let offsetY = 0;
      if (isFinalTarget && closestFilterData) {
        offsetX = closestFilterData.bounds.minX;
        offsetY = closestFilterData.bounds.minY;
      }
      this._updateFilterUniforms(
        input,
        output,
        activeFilterData,
        offsetX,
        offsetY,
        resolution,
        isFinalTarget,
        clearMode,
      );
      let filterToApply = filter.enabled ? filter : this._getPassthroughFilter();
      this._setupBindGroupsAndRender(filterToApply, input, renderer);
    }
    calculateSpriteMatrix(outputMatrix, sprite) {
      let activeFilterData = this._activeFilterData;
      let mappingMatrix = outputMatrix.set(
        activeFilterData.inputTexture._source.width,
        0,
        0,
        activeFilterData.inputTexture._source.height,
        activeFilterData.bounds.minX,
        activeFilterData.bounds.minY,
      );
      let worldTransform = sprite.worldTransform.copyTo(Matrix.shared);
      let renderGroup = sprite.renderGroup || sprite.parentRenderGroup;
      if (renderGroup && renderGroup.cacheToLocalTransform) {
        worldTransform.prepend(renderGroup.cacheToLocalTransform);
      }
      worldTransform.invert();
      mappingMatrix.prepend(worldTransform);
      mappingMatrix.scale(1 / sprite.texture.orig.width, 1 / sprite.texture.orig.height);
      mappingMatrix.translate(sprite.anchor.x, sprite.anchor.y);
      return mappingMatrix;
    }
    destroy() {
      this._passthroughFilter?.destroy(true);
      this._passthroughFilter = null;
      TexturePool.off("evict", this._unbindPassTextures, this);
      this._globalFilterBindGroup.destroy();
    }
    _unbindPassTextures() {
      let globalFilterBindGroup = this._globalFilterBindGroup;
      globalFilterBindGroup.setResourceUnwatched(Texture.EMPTY.source, 1);
      globalFilterBindGroup.setResourceUnwatched(Texture.EMPTY.source.style, 2);
      globalFilterBindGroup.setResourceUnwatched(Texture.EMPTY.source, 3);
    }
    _getPassthroughFilter() {
      this._passthroughFilter ?? (this._passthroughFilter = new PassthroughFilter());
      return this._passthroughFilter;
    }
    _setupBindGroupsAndRender(filter, input, renderer) {
      if (renderer.renderPipes.uniformBatch) {
        let uboResource = renderer.renderPipes.uniformBatch.getUboResource(this._filterGlobalUniforms);
        this._globalFilterBindGroup.setResourceUnwatched(uboResource, 0);
      } else this._globalFilterBindGroup.setResourceUnwatched(this._filterGlobalUniforms, 0);
      this._globalFilterBindGroup.setResourceUnwatched(input.source, 1);
      this._globalFilterBindGroup.setResourceUnwatched(input.source.style, 2);
      filter.groups[0] = this._globalFilterBindGroup;
      renderer.encoder.draw({
        geometry: quadGeometry,
        shader: filter,
        state: filter._state,
        topology: "triangle-list",
      });
      if (renderer.type === RendererType.WEBGL) {
        renderer.renderTarget.finishRenderPass();
      }
    }
    _setupFilterTextures(filterData, bounds, renderer, previousFilterData) {
      filterData.backTexture = Texture.EMPTY;
      filterData.inputTexture = TexturePool.getOptimalTexture({
        width: bounds.width,
        height: bounds.height,
        resolution: filterData.resolution,
        antialias: filterData.antialias,
      });
      if (filterData.blendRequired) {
        renderer.renderTarget.finishRenderPass();
        let renderTarget = renderer.renderTarget.getRenderTarget(filterData.outputRenderSurface);
        let source = renderTarget.colorTexture.source;
        let alignedTexture = TexturePool.getAlignedTexture(filterData.inputTexture, source._resolution, source.format);
        filterData.backTexture = this._copyBackTexture(
          renderTarget,
          alignedTexture,
          bounds,
          previousFilterData?.bounds,
        );
      }
      renderer.renderTarget.bind({ target: filterData.inputTexture, clear: true });
      renderer.globalUniforms.push({ offset: bounds });
    }
    _updateFilterUniforms(input, output, filterData, offsetX, offsetY, resolution, isFinalTarget, clear) {
      let uniforms = this._filterGlobalUniforms.uniforms;
      let uOutputFrame = uniforms.uOutputFrame;
      let uInputSize = uniforms.uInputSize;
      let uInputPixel = uniforms.uInputPixel;
      let uInputClamp = uniforms.uInputClamp;
      let uGlobalFrame = uniforms.uGlobalFrame;
      let uOutputTexture = uniforms.uOutputTexture;
      if (isFinalTarget) {
        uOutputFrame[0] = filterData.bounds.minX - offsetX;
        uOutputFrame[1] = filterData.bounds.minY - offsetY;
      } else {
        uOutputFrame[0] = 0;
        uOutputFrame[1] = 0;
      }
      uOutputFrame[2] = input.frame.width;
      uOutputFrame[3] = input.frame.height;
      uInputSize[0] = input.source.width;
      uInputSize[1] = input.source.height;
      uInputSize[2] = 1 / uInputSize[0];
      uInputSize[3] = 1 / uInputSize[1];
      uInputPixel[0] = input.source.pixelWidth;
      uInputPixel[1] = input.source.pixelHeight;
      uInputPixel[2] = 1 / uInputPixel[0];
      uInputPixel[3] = 1 / uInputPixel[1];
      uInputClamp[0] = 0.5 * uInputPixel[2];
      uInputClamp[1] = 0.5 * uInputPixel[3];
      uInputClamp[2] = input.frame.width * uInputSize[2] - 0.5 * uInputPixel[2];
      uInputClamp[3] = input.frame.height * uInputSize[3] - 0.5 * uInputPixel[3];
      let colorTexture = this.renderer.renderTarget.rootRenderTarget.colorTexture;
      uGlobalFrame[0] = offsetX * resolution;
      uGlobalFrame[1] = offsetY * resolution;
      uGlobalFrame[2] = colorTexture.source.width * resolution;
      uGlobalFrame[3] = colorTexture.source.height * resolution;
      if (output instanceof Texture) {
        output.source.resource = null;
      }
      let renderTarget = this.renderer.renderTarget.getRenderTarget(output);
      this.renderer.renderTarget.bind({ target: output, clear: !!clear });
      if (output instanceof Texture) {
        uOutputTexture[0] = output.frame.width;
        uOutputTexture[1] = output.frame.height;
      } else {
        uOutputTexture[0] = renderTarget.width;
        uOutputTexture[1] = renderTarget.height;
      }
      uOutputTexture[2] = renderTarget.isRoot ? -1 : 1;
      this._filterGlobalUniforms.update();
    }
    _findClosestFilterData() {
      for (let i = this._filterStackIndex - 1; i >= 0; i--) {
        let filterData = this._filterStack[i];
        if (!filterData.skip) return filterData;
      }
      return null;
    }
    _calculateFilterArea(instruction, bounds) {
      if (instruction.renderables) {
        getGlobalRenderableBounds(instruction.renderables, bounds);
      } else {
        if (instruction.filterEffect.filterArea) {
          bounds.clear();
          bounds.addRect(instruction.filterEffect.filterArea);
          bounds.applyMatrix(instruction.container.worldTransform);
        } else {
          instruction.container.getFastGlobalBounds(true, bounds);
        }
      }
      if (instruction.container) {
        let cacheToLocalTransform = (instruction.container.renderGroup || instruction.container.parentRenderGroup)
          .cacheToLocalTransform;
        if (cacheToLocalTransform) {
          bounds.applyMatrix(cacheToLocalTransform);
        }
      }
    }
    _applyFiltersToTexture(filterData, clear) {
      let inputTexture = filterData.inputTexture;
      let bounds = filterData.bounds;
      let filters = filterData.filters;
      let firstEnabledIndex = filterData.firstEnabledIndex;
      let lastEnabledIndex = filterData.lastEnabledIndex;
      this._globalFilterBindGroup.setResourceUnwatched(inputTexture.source.style, 2);
      this._globalFilterBindGroup.setResourceUnwatched(filterData.backTexture.source, 3);
      if (firstEnabledIndex === lastEnabledIndex)
        filters[firstEnabledIndex].apply(this, inputTexture, filterData.outputRenderSurface, clear);
      else {
        let input = filterData.inputTexture;
        let optimalTexture = TexturePool.getOptimalTexture({
          width: bounds.width,
          height: bounds.height,
          resolution: input.source._resolution,
        });
        let output = optimalTexture;
        for (let i = firstEnabledIndex; i < lastEnabledIndex; i++) {
          let filter = filters[i];
          if (!filter.enabled) continue;
          filter.apply(this, input, output, true);
          let swap = input;
          input = output;
          output = swap;
        }
        filters[lastEnabledIndex].apply(this, input, filterData.outputRenderSurface, clear);
        TexturePool.returnTexture(optimalTexture);
      }
    }
    _calculateFilterBounds(filterData, viewport, rootAntialias, rootResolution, paddingMultiplier) {
      let renderer = this.renderer;
      let bounds = filterData.bounds;
      let filters = filterData.filters;
      let resolution = 1 / 0;
      let padding = 0;
      let antialias = true;
      let blendRequired = false;
      let isSupported = false;
      let clipToViewport = true;
      let firstEnabledIndex = -1;
      let lastEnabledIndex = -1;
      for (let i = 0; i < filters.length; i++) {
        let filter = filters[i];
        if (!filter.enabled) continue;
        if (firstEnabledIndex === -1) {
          firstEnabledIndex = i;
        }
        lastEnabledIndex = i;
        resolution = Math.min(resolution, filter.resolution === "inherit" ? rootResolution : filter.resolution);
        padding += filter.padding;
        if (filter.antialias === "off") {
          antialias = false;
        } else {
          if (filter.antialias === "inherit" && antialias) {
            antialias = rootAntialias;
          }
        }
        if (!filter.clipToViewport) {
          clipToViewport = false;
        }
        if (!!!(filter.compatibleRenderers & renderer.type)) {
          isSupported = false;
          break;
        }
        if (filter.blendRequired && !(renderer.backBuffer?.useBackBuffer ?? true)) {
          warn(
            "Blend filter requires backBuffer on WebGL renderer to be enabled. Set `useBackBuffer: true` in the renderer options.",
          );
          isSupported = false;
          break;
        }
        isSupported = true;
        if (!blendRequired) {
          blendRequired = filter.blendRequired;
        }
      }
      if (!isSupported) {
        filterData.skip = true;
        return;
      }
      if (clipToViewport) {
        bounds.fitBounds(0, viewport.width / rootResolution, 0, viewport.height / rootResolution);
      }
      bounds
        .scale(resolution)
        .ceil()
        .scale(1 / resolution)
        .pad((padding | 0) * paddingMultiplier);
      if (!bounds.isPositive) {
        filterData.skip = true;
        return;
      }
      filterData.antialias = antialias;
      filterData.resolution = resolution;
      filterData.blendRequired = blendRequired;
      filterData.firstEnabledIndex = firstEnabledIndex;
      filterData.lastEnabledIndex = lastEnabledIndex;
    }
    _popFilterData() {
      this._filterStackIndex--;
      return this._filterStack[this._filterStackIndex];
    }
    _getPreviousFilterData() {
      for (let i = this._filterStackIndex - 2; i >= 0; i--) {
        let filterData = this._filterStack[i];
        if (!filterData.skip) return filterData;
      }
      return null;
    }
    _pushFilterData() {
      let filterData = this._filterStack[this._filterStackIndex];
      if (!filterData) {
        filterData = this._filterStack[this._filterStackIndex] = new FilterData();
      }
      this._filterStackIndex++;
      return filterData;
    }
  };
  FilterSystem.extension = { type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem], name: "filter" };
});
