var GpuDepthCopy;
var __kat = __esm(() => {
  "use strict";

  GpuDepthCopy = class {
    static {
      __name(this, "GpuDepthCopy");
    }
    constructor(renderer) {
      this._variants = Object.create(null);
      this._bindGroups = new WeakMap();
      this._depthStencilAttachment = { view: null, depthLoadOp: "load", depthStoreOp: "store" };
      this._passDescriptor = {
        label: "depth-copy",
        colorAttachments: [],
        depthStencilAttachment: this._depthStencilAttachment,
      };
      this._renderer = renderer;
      this._device = renderer.gpu.device;
    }
    copy(e, t, r, a, n, o) {
      var d;
      var c;
      let gpuSource = this._renderer.texture.getGpuSource(t);
      let sampleCount = gpuSource.sampleCount;
      let b = (d = this._variants)[sampleCount] ?? (d[sampleCount] = this._createVariant(sampleCount));
      let _ = this._bindGroups.get(gpuSource);
      if (!_) {
        _ = this._device.createBindGroup({
          layout: b.layout,
          entries: [{ binding: 0, resource: gpuSource.createView({ aspect: "depth-only" }) }],
        });
        this._bindGroups.set(gpuSource, _);
      }
      let format = r.format;
      let depthStencilAttachment = this._depthStencilAttachment;
      let m = format.includes("stencil");
      depthStencilAttachment.view = this._renderer.texture.getTextureView(r);
      depthStencilAttachment.stencilLoadOp = m ? "load" : void 0;
      depthStencilAttachment.stencilStoreOp = m ? "store" : void 0;
      let g = e.beginRenderPass(this._passDescriptor);
      depthStencilAttachment.view = null;
      let w = ((a.x - o.x + 32768) | ((a.y - o.y + 32768) << 16)) >>> 0;
      g.setViewport(o.x, o.y, n.width, n.height, 0, 1);
      g.setPipeline((c = b.pipelines)[format] ?? (c[format] = this._createPipeline(format, b)));
      g.setBindGroup(0, _);
      g.draw(3, 1, 0, w);
      g.end();
    }
    _createVariant(e) {
      let t = e > 1;
      let bindGroupLayout = this._device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: "depth", multisampled: t } },
        ],
      });
      let shaderModule = this._device.createShaderModule({
        label: "depth-copy",
        code: `
                @group(0) @binding(0) var source: ${t ? "texture_depth_multisampled_2d" : "texture_depth_2d"};

                struct Varyings {
                    @builtin(position) position: vec4<f32>,
                    @location(0) @interpolate(flat) offset: vec2<i32>,
                };

                @vertex
                fn vertexMain(@builtin(vertex_index) i: u32, @builtin(instance_index) packed: u32) -> Varyings {
                    let pos = array<vec2<f32>, 3>(vec2<f32>(-1.0, -1.0), vec2<f32>(3.0, -1.0), vec2<f32>(-1.0, 3.0));
                    let offset = vec2<i32>(i32(packed & 0xffffu), i32(packed >> 16u)) - vec2<i32>(32768);

                    return Varyings(vec4<f32>(pos[i], 0.0, 1.0), offset);
                }

                @fragment
                fn fragmentMain(varyings: Varyings) -> @builtin(frag_depth) f32 {
                    return textureLoad(source, vec2<i32>(varyings.position.xy) + varyings.offset, 0);
                }
            `,
      });
      return {
        layout: bindGroupLayout,
        pipelineLayout: this._device.createPipelineLayout({ bindGroupLayouts: [bindGroupLayout] }),
        module: shaderModule,
        pipelines: Object.create(null),
      };
    }
    _createPipeline(format, t) {
      return this._device.createRenderPipeline({
        label: "depth-copy",
        layout: t.pipelineLayout,
        vertex: { module: t.module, entryPoint: "vertexMain" },
        fragment: { module: t.module, entryPoint: "fragmentMain", targets: [] },
        depthStencil: { format, depthWriteEnabled: true, depthCompare: "always" },
      });
    }
  };
});
