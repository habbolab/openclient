function generateArraySyncSTD40(uniform, offset) {
  let slots = Math.max(wgslToStd40Size[uniform.data.type] / 16, 1);
  let elementLength = uniform.data.value.length / uniform.data.size;
  let padding = (4 - (elementLength % 4)) % 4;
  let dataName = uniform.data.type.indexOf("i32") >= 0 ? "dataInt32" : "data";
  return `
        v = uv.${uniform.data.name};
        offset += ${offset};

        arrayOffset = offset;

        t = 0;

        for(var i=0; i < ${uniform.data.size * slots}; i++)
        {
            for(var j = 0; j < ${elementLength}; j++)
            {
                ${dataName}[arrayOffset++] = v[t++];
            }
            ${padding !== 0 ? `arrayOffset += ${padding};` : ""}
        }
    `;
}
var initGenerateArraySyncSTD40 = __esm(() => {
  "use strict";

  initCreateUboElementsSTD40();
  __name(generateArraySyncSTD40, "generateArraySyncSTD40");
});
