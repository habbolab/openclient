var GpuMipmapGenerator;
var initGpuMipmapGenerator = __esm(() => {
  "use strict";

  GpuMipmapGenerator = class {
    static {
      __name(this, "GpuMipmapGenerator");
    }
    constructor(device) {
      this._pipelines = {};
      this._device = device;
      this._sampler = device.createSampler({ minFilter: "linear" });
    }
    _getMipmapPipeline(e) {
      let t = this._pipelines[e];
      if (!t) {
        if (!this._mipmapShaderModule) {
          this._mipmapShaderModule = this._device.createShaderModule({
            code: `
                        var<private> pos : array<vec2<f32>, 3> = array<vec2<f32>, 3>(
                        vec2<f32>(-1.0, -1.0), vec2<f32>(-1.0, 3.0), vec2<f32>(3.0, -1.0));

                        struct VertexOutput {
                        @builtin(position) position : vec4<f32>,
                        @location(0) texCoord : vec2<f32>,
                        };

                        @vertex
                        fn vertexMain(@builtin(vertex_index) vertexIndex : u32) -> VertexOutput {
                        var output : VertexOutput;
                        output.texCoord = pos[vertexIndex] * vec2<f32>(0.5, -0.5) + vec2<f32>(0.5);
                        output.position = vec4<f32>(pos[vertexIndex], 0.0, 1.0);
                        return output;
                        }

                        @group(0) @binding(0) var imgSampler : sampler;
                        @group(0) @binding(1) var img : texture_2d<f32>;

                        @fragment
                        fn fragmentMain(@location(0) texCoord : vec2<f32>) -> @location(0) vec4<f32> {
                        return textureSample(img, imgSampler, texCoord);
                        }
                    `,
          });
        }
        t = this._device.createRenderPipeline({
          layout: "auto",
          vertex: { module: this._mipmapShaderModule, entryPoint: "vertexMain" },
          fragment: { module: this._mipmapShaderModule, entryPoint: "fragmentMain", targets: [{ format: e }] },
        });
        this._pipelines[e] = t;
      }
      return t;
    }
    generateMipmap(e) {
      if (e.dimension === "3d") throw new Error("[GpuMipmapGenerator] a 3D texture uses Gpu3dMipmapGenerator.");
      if (e.dimension === "1d") throw new Error("Generating mipmaps for 1d textures is currently unsupported!");
      let t = this._getMipmapPipeline(e.format);
      let r = e;
      let depthOrArrayLayers = e.depthOrArrayLayers || 1;
      let s = e.usage & GPUTextureUsage.RENDER_ATTACHMENT;
      if (!s) {
        let c = {
          size: { width: Math.ceil(e.width / 2), height: Math.ceil(e.height / 2), depthOrArrayLayers },
          format: e.format,
          usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT,
          mipLevelCount: e.mipLevelCount - 1,
        };
        r = this._device.createTexture(c);
      }
      let commandEncoder = this._device.createCommandEncoder({});
      let bindGroupLayout = t.getBindGroupLayout(0);
      for (let i = 0; i < depthOrArrayLayers; ++i) {
        let f = e.createView({
          baseMipLevel: 0,
          mipLevelCount: 1,
          dimension: "2d",
          baseArrayLayer: i,
          arrayLayerCount: 1,
        });
        let l = s ? 1 : 0;
        for (let j = 1; j < e.mipLevelCount; ++j) {
          let view = r.createView({
            baseMipLevel: l++,
            mipLevelCount: 1,
            dimension: "2d",
            baseArrayLayer: i,
            arrayLayerCount: 1,
          });
          let u = commandEncoder.beginRenderPass({
            colorAttachments: [{ view, storeOp: "store", loadOp: "clear", clearValue: { r: 0, g: 0, b: 0, a: 0 } }],
          });
          let bindGroup = this._device.createBindGroup({
            layout: bindGroupLayout,
            entries: [
              { binding: 0, resource: this._sampler },
              { binding: 1, resource: f },
            ],
          });
          u.setPipeline(t);
          u.setBindGroup(0, bindGroup);
          u.draw(3, 1, 0, 0);
          u.end();
          f = view;
        }
      }
      if (!s) {
        let c = { width: Math.ceil(e.width / 2), height: Math.ceil(e.height / 2), depthOrArrayLayers };
        for (let i = 1; i < e.mipLevelCount; ++i) {
          commandEncoder.copyTextureToTexture({ texture: r, mipLevel: i - 1 }, { texture: e, mipLevel: i }, c);
          c.width = Math.ceil(c.width / 2);
          c.height = Math.ceil(c.height / 2);
        }
      }
      this._device.queue.submit([commandEncoder.finish()]);
      if (!s) {
        r.destroy();
      }
      return e;
    }
  };
});
