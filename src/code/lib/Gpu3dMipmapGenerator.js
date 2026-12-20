function assertMipmap3dTexture(format, hasStorage) {
  if (!hasStorage) throw new Error("[Gpu3dMipmapGenerator] generating mipmaps for a 3D texture needs storage: true.");
  if (!supportedMipmap3dFormats.includes(format))
    throw new Error(
      `[Gpu3dMipmapGenerator] format '${format}' can't be downsampled. Use ${supportedMipmap3dFormats.join(", ")}.`,
    );
}
var supportedMipmap3dFormats;
var Gpu3dMipmapGenerator;
var initGpu3dMipmapGenerator = __esm(() => {
  "use strict";

  supportedMipmap3dFormats = ["rgba8unorm", "rgba16float"];
  __name(assertMipmap3dTexture, "assertMipmap3dTexture");
  Gpu3dMipmapGenerator = class {
    static {
      __name(this, "Gpu3dMipmapGenerator");
    }
    constructor(device) {
      this._pipelines = {};
      this._device = device;
      this._sampler = device.createSampler({ magFilter: "linear", minFilter: "linear" });
    }
    _getMipmapPipeline(format) {
      var pipelines;
      (pipelines = this._pipelines)[format] ??
        (pipelines[format] = this._device.createComputePipeline({
          layout: "auto",
          compute: {
            module: this._device.createShaderModule({
              code: `
                        @group(0) @binding(0) var srcSampler : sampler;
                        @group(0) @binding(1) var src : texture_3d<f32>;
                        @group(0) @binding(2) var dst : texture_storage_3d<${format}, write>;

                        @compute @workgroup_size(4, 4, 4)
                        fn main(@builtin(global_invocation_id) gid : vec3<u32>) {
                            let dstSize = textureDimensions(dst);

                            if (gid.x >= dstSize.x || gid.y >= dstSize.y || gid.z >= dstSize.z) {
                                return;
                            }

                            // centre of the 2x2x2 footprint in the previous mip. When a dimension is
                            // odd its last texel, row or slice is never sampled, as in the 2D generator
                            let uv = (vec3<f32>(gid) * 2.0 + 1.0) / vec3<f32>(textureDimensions(src));

                            textureStore(dst, gid, textureSampleLevel(src, srcSampler, uv, 0.0));
                        }
                    `,
            }),
            entryPoint: "main",
          },
        }));
      return this._pipelines[format];
    }
    generateMipmap(texture) {
      if (texture.dimension !== "3d") throw new Error("[Gpu3dMipmapGenerator] generateMipmap expects a 3D texture.");
      if (texture.mipLevelCount < 2) return;
      assertMipmap3dTexture(texture.format, (texture.usage & GPUTextureUsage.STORAGE_BINDING) !== 0);
      let pipeline = this._getMipmapPipeline(texture.format);
      let bindGroupLayout = pipeline.getBindGroupLayout(0);
      let commandEncoder = this._device.createCommandEncoder({ label: "Gpu3dMipmapGenerator" });
      let passEncoder = commandEncoder.beginComputePass();
      passEncoder.setPipeline(pipeline);
      let width = texture.width;
      let height = texture.height;
      let depth = texture.depthOrArrayLayers;
      let sourceView = texture.createView({ dimension: "3d", baseMipLevel: 0, mipLevelCount: 1 });
      for (let i = 1; i < texture.mipLevelCount; i++) {
        width = Math.max(1, width >> 1);
        height = Math.max(1, height >> 1);
        depth = Math.max(1, depth >> 1);
        let view = texture.createView({ dimension: "3d", baseMipLevel: i, mipLevelCount: 1 });
        passEncoder.setBindGroup(
          0,
          this._device.createBindGroup({
            layout: bindGroupLayout,
            entries: [
              { binding: 0, resource: this._sampler },
              { binding: 1, resource: sourceView },
              { binding: 2, resource: view },
            ],
          }),
        );
        passEncoder.dispatchWorkgroups(Math.ceil(width / 4), Math.ceil(height / 4), Math.ceil(depth / 4));
        sourceView = view;
      }
      passEncoder.end();
      this._device.queue.submit([commandEncoder.finish()]);
    }
  };
});
