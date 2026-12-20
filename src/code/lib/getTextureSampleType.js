function getTextureSampleType(type) {
  return type.endsWith("<u32>") ? "uint" : type.endsWith("<i32>") ? "sint" : "float";
}
function generateGpuLayoutGroups({ groups: bindingEntries }) {
  let layoutGroups = [];
  for (let index = 0; index < bindingEntries.length; index++) {
    let entry = bindingEntries[index];
    if (!layoutGroups[entry.group]) {
      layoutGroups[entry.group] = [];
    }
    if (entry.accessMode === "uniform") {
      layoutGroups[entry.group].push({
        binding: entry.binding,
        visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
        buffer: { type: "uniform" },
      });
    } else {
      if (entry.accessMode === "storage") {
        layoutGroups[entry.group].push({
          binding: entry.binding,
          visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
          buffer: { type: "read-only-storage" },
        });
      } else {
        if (entry.type === "sampler") {
          layoutGroups[entry.group].push({
            binding: entry.binding,
            visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
            sampler: { type: "filtering" },
          });
        } else {
          if (entry.type === "sampler_comparison") {
            layoutGroups[entry.group].push({
              binding: entry.binding,
              visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
              sampler: { type: "comparison" },
            });
          } else {
            if (entry.type === "texture_2d" || entry.type.startsWith("texture_2d<")) {
              layoutGroups[entry.group].push({
                binding: entry.binding,
                visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                texture: { sampleType: getTextureSampleType(entry.type), viewDimension: "2d", multisampled: false },
              });
            } else {
              if (entry.type === "texture_depth_2d") {
                layoutGroups[entry.group].push({
                  binding: entry.binding,
                  visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                  texture: { sampleType: "depth", viewDimension: "2d", multisampled: false },
                });
              } else {
                if (entry.type === "texture_depth_2d_array") {
                  layoutGroups[entry.group].push({
                    binding: entry.binding,
                    visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                    texture: { sampleType: "depth", viewDimension: "2d-array", multisampled: false },
                  });
                } else {
                  if (entry.type === "texture_2d_array" || entry.type.startsWith("texture_2d_array<")) {
                    layoutGroups[entry.group].push({
                      binding: entry.binding,
                      visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                      texture: {
                        sampleType: getTextureSampleType(entry.type),
                        viewDimension: "2d-array",
                        multisampled: false,
                      },
                    });
                  } else {
                    if (entry.type === "texture_3d" || entry.type.startsWith("texture_3d<")) {
                      layoutGroups[entry.group].push({
                        binding: entry.binding,
                        visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                        texture: {
                          sampleType: getTextureSampleType(entry.type),
                          viewDimension: "3d",
                          multisampled: false,
                        },
                      });
                    } else {
                      if (entry.type === "texture_cube" || entry.type.startsWith("texture_cube<")) {
                        layoutGroups[entry.group].push({
                          binding: entry.binding,
                          visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
                          texture: {
                            sampleType: getTextureSampleType(entry.type),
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
  for (let i = 0; i < layoutGroups.length; i++)
    if (!layoutGroups[i]) {
      layoutGroups[i] = [];
    }
  return layoutGroups;
}
var initGetTextureSampleType = __esm(() => {
  "use strict";

  initShaderStage();
  __name(getTextureSampleType, "getTextureSampleType");
  __name(generateGpuLayoutGroups, "generateGpuLayoutGroups");
});
