var textureBit;
var textureBitGl;
var initTextureBit = __esm(() => {
  "use strict";

  textureBit = {
    name: "texture-bit",
    vertex: {
      header: `

        struct TextureUniforms {
            uTextureMatrix:mat3x3<f32>,
        }

        @group(2) @binding(2) var<uniform> textureUniforms : TextureUniforms;
        `,
      main: `
            uv = (textureUniforms.uTextureMatrix * vec3(uv, 1.0)).xy;
        `,
    },
    fragment: {
      header: `
            @group(2) @binding(0) var uTexture: texture_2d<f32>;
            @group(2) @binding(1) var uSampler: sampler;


        `,
      main: `
            outColor = textureSample(uTexture, uSampler, vUV);
        `,
    },
  };
  textureBitGl = {
    name: "texture-bit",
    vertex: {
      header: `
            uniform mat3 uTextureMatrix;
        `,
      main: `
            uv = (uTextureMatrix * vec3(uv, 1.0)).xy;
        `,
    },
    fragment: {
      header: `
        uniform sampler2D uTexture;


        `,
      main: `
            outColor = texture(uTexture, vUV);
        `,
    },
  };
});
