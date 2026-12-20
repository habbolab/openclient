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
    copy(e, t, r, a) {
      var s;
      let gpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(t);
      let texture = t.colorAttachments[r].texture;
      (s = gpuRenderTarget.msaaBackTextures)[r] ??
        (s[r] = new TextureSourceRef({
          label: "msaa-back-texture",
          width: texture.width,
          height: texture.height,
          resolution: texture._resolution,
          format: gpuRenderTarget.msaaTextures[r].format,
          autoGenerateMipmaps: false,
          autoGarbageCollect: true,
        }));
      let gpuSource = this._renderer.texture.getGpuSource(gpuRenderTarget.msaaBackTextures[r]);
      e.copyTextureToTexture(
        { texture: a },
        { texture: gpuSource },
        { width: Math.min(a.width, gpuSource.width), height: Math.min(a.height, gpuSource.height) },
      );
    }
    draw(e, t, r) {
      var a;
      let gpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(t);
      let gpuSource = this._renderer.texture.getGpuSource(gpuRenderTarget.msaaBackTextures[r]);
      let d = t.depthStencilAttachment?.texture.format ?? "";
      for (let l of t.colorAttachments) d += `|${l.texture.format}`;
      let c = (a = this._pipelines)[d] ?? (a[d] = []);
      let f = this._bindGroups.get(gpuSource);
      if (!f) {
        f = this._device.createBindGroup({
          layout: this._layout,
          entries: [{ binding: 0, resource: gpuSource.createView() }],
        });
        this._bindGroups.set(gpuSource, f);
      }
      e.setPipeline(c[r] ?? (c[r] = this._createPipeline(t, r)));
      e.setBindGroup(0, f);
      e.draw(3);
    }
    _getModule(e) {
      var t;
      (t = this._modules)[e] ??
        (t[e] = this._device.createShaderModule({
          label: "msaa-restore",
          code: `
                @group(0) @binding(0) var resolved: texture_2d<f32>;

                @vertex
                fn vertexMain(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
                    let pos = array<vec2<f32>, 3>(vec2<f32>(-1.0, -1.0), vec2<f32>(3.0, -1.0), vec2<f32>(-1.0, 3.0));

                    return vec4<f32>(pos[i], 0.0, 1.0);
                }

                @fragment
                fn fragmentMain(@builtin(position) position: vec4<f32>) -> @location(${e}) vec4<f32> {
                    return textureLoad(resolved, vec2<i32>(position.xy), 0);
                }
            `,
        }));
      return this._modules[e];
    }
    _createPipeline(e, t) {
      let format = e.depthStencilAttachment?.texture.format;
      let a;
      if (format) {
        a = { format };
        if (format.includes("depth")) {
          a.depthWriteEnabled = false;
          a.depthCompare = "always";
        }
      }
      let s = this._getModule(t);
      return this._device.createRenderPipeline({
        label: "msaa-restore",
        layout: this._pipelineLayout,
        vertex: { module: s, entryPoint: "vertexMain" },
        fragment: {
          module: s,
          entryPoint: "fragmentMain",
          targets: e.colorAttachments.map((o, d) => ({
            format: o.texture.format,
            writeMask: d === t ? GPUColorWrite.ALL : 0,
          })),
        },
        depthStencil: a,
        multisample: { count: 4 },
      });
    }
  };
});
