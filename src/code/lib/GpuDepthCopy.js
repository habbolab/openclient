var GpuDepthCopy;
var GpuDepthCopyModule = __esm(() => {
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
    copy(encoder, sourceTexture, targetTexture, sourceOrigin, copySize, viewportOrigin) {
      var variants;
      var pipelines;
      let gpuSource = this._renderer.texture.getGpuSource(sourceTexture);
      let sampleCount = gpuSource.sampleCount;
      let variant =
        (variants = this._variants)[sampleCount] ?? (variants[sampleCount] = this._createVariant(sampleCount));
      let bindGroup = this._bindGroups.get(gpuSource);
      if (!bindGroup) {
        bindGroup = this._device.createBindGroup({
          layout: variant.layout,
          entries: [{ binding: 0, resource: gpuSource.createView({ aspect: "depth-only" }) }],
        });
        this._bindGroups.set(gpuSource, bindGroup);
      }
      let format = targetTexture.format;
      let depthStencilAttachment = this._depthStencilAttachment;
      let hasStencil = format.includes("stencil");
      depthStencilAttachment.view = this._renderer.texture.getTextureView(targetTexture);
      depthStencilAttachment.stencilLoadOp = hasStencil ? "load" : void 0;
      depthStencilAttachment.stencilStoreOp = hasStencil ? "store" : void 0;
      let passEncoder = encoder.beginRenderPass(this._passDescriptor);
      depthStencilAttachment.view = null;
      let packedOffset =
        ((sourceOrigin.x - viewportOrigin.x + 32768) | ((sourceOrigin.y - viewportOrigin.y + 32768) << 16)) >>> 0;
      passEncoder.setViewport(viewportOrigin.x, viewportOrigin.y, copySize.width, copySize.height, 0, 1);
      passEncoder.setPipeline(
        (pipelines = variant.pipelines)[format] ?? (pipelines[format] = this._createPipeline(format, variant)),
      );
      passEncoder.setBindGroup(0, bindGroup);
      passEncoder.draw(3, 1, 0, packedOffset);
      passEncoder.end();
    }
    _createVariant(sampleCount) {
      let multisampled = sampleCount > 1;
      let bindGroupLayout = this._device.createBindGroupLayout({
        entries: [{ binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: "depth", multisampled } }],
      });
      let shaderModule = this._device.createShaderModule({
        label: "depth-copy",
        code: `
                @group(0) @binding(0) var source: ${multisampled ? "texture_depth_multisampled_2d" : "texture_depth_2d"};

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
    _createPipeline(format, variant) {
      return this._device.createRenderPipeline({
        label: "depth-copy",
        layout: variant.pipelineLayout,
        vertex: { module: variant.module, entryPoint: "vertexMain" },
        fragment: { module: variant.module, entryPoint: "fragmentMain", targets: [] },
        depthStencil: { format, depthWriteEnabled: true, depthCompare: "always" },
      });
    }
  };
});
