function assertMipmap3dTexture(i, e) {
  if (!e) throw new Error("[Gpu3dMipmapGenerator] generating mipmaps for a 3D texture needs storage: true.");
  if (!supportedMipmap3dFormats.includes(i))
    throw new Error(
      `[Gpu3dMipmapGenerator] format '${i}' can't be downsampled. Use ${supportedMipmap3dFormats.join(", ")}.`,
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
    _getMipmapPipeline(e) {
      var t;
      (t = this._pipelines)[e] ??
        (t[e] = this._device.createComputePipeline({
          layout: "auto",
          compute: {
            module: this._device.createShaderModule({
              code: `
                        @group(0) @binding(0) var srcSampler : sampler;
                        @group(0) @binding(1) var src : texture_3d<f32>;
                        @group(0) @binding(2) var dst : texture_storage_3d<${e}, write>;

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
      return this._pipelines[e];
    }
    generateMipmap(e) {
      if (e.dimension !== "3d") throw new Error("[Gpu3dMipmapGenerator] generateMipmap expects a 3D texture.");
      if (e.mipLevelCount < 2) return;
      assertMipmap3dTexture(e.format, (e.usage & GPUTextureUsage.STORAGE_BINDING) !== 0);
      let t = this._getMipmapPipeline(e.format);
      let bindGroupLayout = t.getBindGroupLayout(0);
      let commandEncoder = this._device.createCommandEncoder({ label: "Gpu3dMipmapGenerator" });
      let s = commandEncoder.beginComputePass();
      s.setPipeline(t);
      let o = e.width;
      let d = e.height;
      let c = e.depthOrArrayLayers;
      let f = e.createView({ dimension: "3d", baseMipLevel: 0, mipLevelCount: 1 });
      for (let i = 1; i < e.mipLevelCount; i++) {
        o = Math.max(1, o >> 1);
        d = Math.max(1, d >> 1);
        c = Math.max(1, c >> 1);
        let view = e.createView({ dimension: "3d", baseMipLevel: i, mipLevelCount: 1 });
        s.setBindGroup(
          0,
          this._device.createBindGroup({
            layout: bindGroupLayout,
            entries: [
              { binding: 0, resource: this._sampler },
              { binding: 1, resource: f },
              { binding: 2, resource: view },
            ],
          }),
        );
        s.dispatchWorkgroups(Math.ceil(o / 4), Math.ceil(d / 4), Math.ceil(c / 4));
        f = view;
      }
      s.end();
      this._device.queue.submit([commandEncoder.finish()]);
    }
  };
});
