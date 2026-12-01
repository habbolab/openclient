function getTextureSampleType(i) {
  return i.endsWith("<u32>") ? "uint" : i.endsWith("<i32>") ? "sint" : "float";
}
function generateGpuLayoutGroups({ groups: i }) {
  let e = [];
  for (let t = 0; t < i.length; t++) {
    let r = i[t];
    if (!e[r.group]) {
      e[r.group] = [];
    }
    if (r.accessMode === "uniform") {
      e[r.group].push({
        binding: r.binding,
        visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
        buffer: { type: "uniform" },
      });
    } else {
      if (r.accessMode === "storage") {
        e[r.group].push({
          binding: r.binding,
          visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
          buffer: { type: "read-only-storage" },
        });
      } else {
        if (r.type === "sampler") {
          e[r.group].push({
            binding: r.binding,
            visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
            sampler: { type: "filtering" },
          });
        } else {
          if (r.type === "sampler_comparison") {
            e[r.group].push({
              binding: r.binding,
              visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
              sampler: { type: "comparison" },
            });
          } else {
            if (r.type === "texture_2d" || r.type.startsWith("texture_2d<")) {
              e[r.group].push({
                binding: r.binding,
                visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                texture: { sampleType: getTextureSampleType(r.type), viewDimension: "2d", multisampled: false },
              });
            } else {
              if (r.type === "texture_depth_2d") {
                e[r.group].push({
                  binding: r.binding,
                  visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                  texture: { sampleType: "depth", viewDimension: "2d", multisampled: false },
                });
              } else {
                if (r.type === "texture_depth_2d_array") {
                  e[r.group].push({
                    binding: r.binding,
                    visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                    texture: { sampleType: "depth", viewDimension: "2d-array", multisampled: false },
                  });
                } else {
                  if (r.type === "texture_2d_array" || r.type.startsWith("texture_2d_array<")) {
                    e[r.group].push({
                      binding: r.binding,
                      visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                      texture: {
                        sampleType: getTextureSampleType(r.type),
                        viewDimension: "2d-array",
                        multisampled: false,
                      },
                    });
                  } else {
                    if (r.type === "texture_3d" || r.type.startsWith("texture_3d<")) {
                      e[r.group].push({
                        binding: r.binding,
                        visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                        texture: { sampleType: getTextureSampleType(r.type), viewDimension: "3d", multisampled: false },
                      });
                    } else {
                      if (r.type === "texture_cube" || r.type.startsWith("texture_cube<")) {
                        e[r.group].push({
                          binding: r.binding,
                          visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                          texture: {
                            sampleType: getTextureSampleType(r.type),
                            viewDimension: "cube",
                            multisampled: false,
                          },
                        });
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  for (let t = 0; t < e.length; t++)
    if (!e[t]) {
      e[t] = [];
    }
  return e;
}
var initGetTextureSampleType = __esm(() => {
  "use strict";

  initShaderStage();
  __name(getTextureSampleType, "getTextureSampleType");
  __name(generateGpuLayoutGroups, "generateGpuLayoutGroups");
});
