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
    _getMipmapPipeline(format) {
      let pipeline = this._pipelines[format];
      if (!pipeline) {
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
        pipeline = this._device.createRenderPipeline({
          layout: "auto",
          vertex: { module: this._mipmapShaderModule, entryPoint: "vertexMain" },
          fragment: { module: this._mipmapShaderModule, entryPoint: "fragmentMain", targets: [{ format }] },
        });
        this._pipelines[format] = pipeline;
      }
      return pipeline;
    }
    generateMipmap(texture) {
      if (texture.dimension === "3d") throw new Error("[GpuMipmapGenerator] a 3D texture uses Gpu3dMipmapGenerator.");
      if (texture.dimension === "1d") throw new Error("Generating mipmaps for 1d textures is currently unsupported!");
      let pipeline = this._getMipmapPipeline(texture.format);
      let targetTexture = texture;
      let depthOrArrayLayers = texture.depthOrArrayLayers || 1;
      let isRenderAttachment = texture.usage & GPUTextureUsage.RENDER_ATTACHMENT;
      if (!isRenderAttachment) {
        let textureDescriptor = {
          size: { width: Math.ceil(texture.width / 2), height: Math.ceil(texture.height / 2), depthOrArrayLayers },
          format: texture.format,
          usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT,
          mipLevelCount: texture.mipLevelCount - 1,
        };
        targetTexture = this._device.createTexture(textureDescriptor);
      }
      let commandEncoder = this._device.createCommandEncoder({});
      let bindGroupLayout = pipeline.getBindGroupLayout(0);
      for (let i = 0; i < depthOrArrayLayers; ++i) {
        let sourceView = texture.createView({
          baseMipLevel: 0,
          mipLevelCount: 1,
          dimension: "2d",
          baseArrayLayer: i,
          arrayLayerCount: 1,
        });
        let baseMipLevel = isRenderAttachment ? 1 : 0;
        for (let j = 1; j < texture.mipLevelCount; ++j) {
          let view = targetTexture.createView({
            baseMipLevel: baseMipLevel++,
            mipLevelCount: 1,
            dimension: "2d",
            baseArrayLayer: i,
            arrayLayerCount: 1,
          });
          let renderPass = commandEncoder.beginRenderPass({
            colorAttachments: [{ view, storeOp: "store", loadOp: "clear", clearValue: { r: 0, g: 0, b: 0, a: 0 } }],
          });
          let bindGroup = this._device.createBindGroup({
            layout: bindGroupLayout,
            entries: [
              { binding: 0, resource: this._sampler },
              { binding: 1, resource: sourceView },
            ],
          });
          renderPass.setPipeline(pipeline);
          renderPass.setBindGroup(0, bindGroup);
          renderPass.draw(3, 1, 0, 0);
          renderPass.end();
          sourceView = view;
        }
      }
      if (!isRenderAttachment) {
        let copySize = {
          width: Math.ceil(texture.width / 2),
          height: Math.ceil(texture.height / 2),
          depthOrArrayLayers,
        };
        for (let i = 1; i < texture.mipLevelCount; ++i) {
          commandEncoder.copyTextureToTexture(
            { texture: targetTexture, mipLevel: i - 1 },
            { texture, mipLevel: i },
            copySize,
          );
          copySize.width = Math.ceil(copySize.width / 2);
          copySize.height = Math.ceil(copySize.height / 2);
        }
      }
      this._device.queue.submit([commandEncoder.finish()]);
      if (!isRenderAttachment) {
        targetTexture.destroy();
      }
      return texture;
    }
  };
});
