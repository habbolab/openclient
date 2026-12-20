var GpuMsaaRestore;
var initGpuMsaaRestore = __esm(() => {
  "use strict";

  initTextureSource();
  GpuMsaaRestore = class {
    static {
      __name(this, "GpuMsaaRestore");
    }
    constructor(renderer) {
      this._pipelines = Object.create(null);
      this._modules = Object.create(null);
      this._bindGroups = new WeakMap();
      this._renderer = renderer;
      this._device = renderer.gpu.device;
      this._layout = this._device.createBindGroupLayout({
        entries: [{ binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: "unfilterable-float" } }],
      });
      this._pipelineLayout = this._device.createPipelineLayout({ bindGroupLayouts: [this._layout] });
    }
    copy(commandEncoder, renderTarget, colorIndex, sourceTexture) {
      var msaaBackTextures;
      let gpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(renderTarget);
      let texture = renderTarget.colorAttachments[colorIndex].texture;
      (msaaBackTextures = gpuRenderTarget.msaaBackTextures)[colorIndex] ??
        (msaaBackTextures[colorIndex] = new TextureSourceRef({
          label: "msaa-back-texture",
          width: texture.width,
          height: texture.height,
          resolution: texture._resolution,
          format: gpuRenderTarget.msaaTextures[colorIndex].format,
          autoGenerateMipmaps: false,
          autoGarbageCollect: true,
        }));
      let gpuSource = this._renderer.texture.getGpuSource(gpuRenderTarget.msaaBackTextures[colorIndex]);
      commandEncoder.copyTextureToTexture(
        { texture: sourceTexture },
        { texture: gpuSource },
        {
          width: Math.min(sourceTexture.width, gpuSource.width),
          height: Math.min(sourceTexture.height, gpuSource.height),
        },
      );
    }
    draw(renderPass, renderTarget, colorIndex) {
      var pipelinesByKey;
      let gpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(renderTarget);
      let gpuSource = this._renderer.texture.getGpuSource(gpuRenderTarget.msaaBackTextures[colorIndex]);
      let pipelineKey = renderTarget.depthStencilAttachment?.texture.format ?? "";
      for (let colorAttachment of renderTarget.colorAttachments) pipelineKey += `|${colorAttachment.texture.format}`;
      let pipelines = (pipelinesByKey = this._pipelines)[pipelineKey] ?? (pipelinesByKey[pipelineKey] = []);
      let bindGroup = this._bindGroups.get(gpuSource);
      if (!bindGroup) {
        bindGroup = this._device.createBindGroup({
          layout: this._layout,
          entries: [{ binding: 0, resource: gpuSource.createView() }],
        });
        this._bindGroups.set(gpuSource, bindGroup);
      }
      renderPass.setPipeline(
        pipelines[colorIndex] ?? (pipelines[colorIndex] = this._createPipeline(renderTarget, colorIndex)),
      );
      renderPass.setBindGroup(0, bindGroup);
      renderPass.draw(3);
    }
    _getModule(colorIndex) {
      var modules;
      (modules = this._modules)[colorIndex] ??
        (modules[colorIndex] = this._device.createShaderModule({
          label: "msaa-restore",
          code: `
                @group(0) @binding(0) var resolved: texture_2d<f32>;

                @vertex
                fn vertexMain(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
                    let pos = array<vec2<f32>, 3>(vec2<f32>(-1.0, -1.0), vec2<f32>(3.0, -1.0), vec2<f32>(-1.0, 3.0));

                    return vec4<f32>(pos[i], 0.0, 1.0);
                }

                @fragment
                fn fragmentMain(@builtin(position) position: vec4<f32>) -> @location(${colorIndex}) vec4<f32> {
                    return textureLoad(resolved, vec2<i32>(position.xy), 0);
                }
            `,
        }));
      return this._modules[colorIndex];
    }
    _createPipeline(renderTarget, colorIndex) {
      let format = renderTarget.depthStencilAttachment?.texture.format;
      let depthStencil;
      if (format) {
        depthStencil = { format };
        if (format.includes("depth")) {
          depthStencil.depthWriteEnabled = false;
          depthStencil.depthCompare = "always";
        }
      }
      let shaderModule = this._getModule(colorIndex);
      return this._device.createRenderPipeline({
        label: "msaa-restore",
        layout: this._pipelineLayout,
        vertex: { module: shaderModule, entryPoint: "vertexMain" },
        fragment: {
          module: shaderModule,
          entryPoint: "fragmentMain",
          targets: renderTarget.colorAttachments.map((colorAttachment, attachmentIndex) => ({
            format: colorAttachment.texture.format,
            writeMask: attachmentIndex === colorIndex ? GPUColorWrite.ALL : 0,
          })),
        },
        depthStencil,
        multisample: { count: 4 },
      });
    }
  };
});
