// A GPUDevice on WebGL2, for a browser without WebGPU. It has only the calls of WebGPU that exec.js, dfg.js and the image
// loader use, and it runs each command at once, because exec.js sends them in order.
// main.js loads this file and shaders.wasm only without WebGPU. Reference: three.js r188 src/renderers/webgl-fallback.

// A browser without WebGPU does not have these names.
globalThis.GPUBufferUsage ??= { MAP_READ: 1, MAP_WRITE: 2, COPY_SRC: 4, COPY_DST: 8, INDEX: 16, VERTEX: 32, UNIFORM: 64, STORAGE: 128, INDIRECT: 256, QUERY_RESOLVE: 512 }
globalThis.GPUTextureUsage ??= { COPY_SRC: 1, COPY_DST: 2, TEXTURE_BINDING: 4, STORAGE_BINDING: 8, RENDER_ATTACHMENT: 16 }
globalThis.GPUMapMode ??= { READ: 1, WRITE: 2 }

const WIDTH = 2048 // texels in a row of a storage texture, as in tools/web/shaders/entry.blood
const SPARE = 31 // the texture unit of uploads and copies
const NO_COMPUTE = 'WebGL2 has no compute shaders. This needs a browser with WebGPU.'

// name: internal format, format, type, bytes of a texel. K is u (unsigned), i, f or d (depth).
function formatTable(gl) {
  const U8 = gl.UNSIGNED_BYTE, I8 = gl.BYTE, U16 = gl.UNSIGNED_SHORT, I16 = gl.SHORT, F16 = gl.HALF_FLOAT, U32 = gl.UNSIGNED_INT, I32 = gl.INT, F32 = gl.FLOAT
  const table = {
    'rgba8unorm-srgb': [gl.SRGB8_ALPHA8, gl.RGBA, U8, 4, 'f'], rgb9e5ufloat: [gl.RGB9_E5, gl.RGB, gl.UNSIGNED_INT_5_9_9_9_REV, 4, 'f'],
    rgb10a2unorm: [gl.RGB10_A2, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, 4, 'f'], rgb10a2uint: [gl.RGB10_A2UI, gl.RGBA_INTEGER, gl.UNSIGNED_INT_2_10_10_10_REV, 4, 'u'],
    rg11b10ufloat: [gl.R11F_G11F_B10F, gl.RGB, gl.UNSIGNED_INT_10F_11F_11F_REV, 4, 'f'],
    depth16unorm: [gl.DEPTH_COMPONENT16, gl.DEPTH_COMPONENT, U16, 2, 'd'], depth24plus: [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, U32, 4, 'd'],
    depth32float: [gl.DEPTH_COMPONENT32F, gl.DEPTH_COMPONENT, F32, 4, 'd'], 'depth24plus-stencil8': [gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL, gl.UNSIGNED_INT_24_8, 4, 'd', true],
    'depth32float-stencil8': [gl.DEPTH32F_STENCIL8, gl.DEPTH_STENCIL, gl.FLOAT_32_UNSIGNED_INT_24_8_REV, 8, 'd', true], stencil8: [gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL, gl.UNSIGNED_INT_24_8, 4, 'd', true]
  }
  for (const [n, letters, format, integer] of [[1, 'r', gl.RED, gl.RED_INTEGER], [2, 'rg', gl.RG, gl.RG_INTEGER], [4, 'rgba', gl.RGBA, gl.RGBA_INTEGER]]) {
    const L = letters.toUpperCase()
    table[letters + '8unorm'] = [gl[L + '8'], format, U8, n, 'f']
    table[letters + '8snorm'] = [gl[L + '8_SNORM'], format, I8, n, 'f']
    for (const [bits, u, i, f] of [[8, U8, I8], [16, U16, I16, F16], [32, U32, I32, F32]]) {
      table[letters + bits + 'uint'] = [gl[L + bits + 'UI'], integer, u, n * bits / 8, 'u']
      table[letters + bits + 'sint'] = [gl[L + bits + 'I'], integer, i, n * bits / 8, 'i']
      if (f) table[letters + bits + 'float'] = [gl[L + bits + 'F'], format, f, n * bits / 8, 'f']
    }
  }
  // Compressed: the block size in place of the format and the type.
  const pack = (name, internal, bytes, w = 4, h = 4) => { table[name] = [internal, w, h, bytes, 'c'] }
  const s3 = gl.getExtension('WEBGL_compressed_texture_s3tc'), s3s = gl.getExtension('WEBGL_compressed_texture_s3tc_srgb')
  const rg = gl.getExtension('EXT_texture_compression_rgtc'), bp = gl.getExtension('EXT_texture_compression_bptc')
  const etc = gl.getExtension('WEBGL_compressed_texture_etc'), astc = gl.getExtension('WEBGL_compressed_texture_astc')
  const bc = s3 && s3s && rg && bp
  if (bc) {
    ;[[1, 8], [3, 16], [5, 16]].forEach(([dxt, bytes], i) => {
      pack(`bc${i + 1}-rgba-unorm`, s3[`COMPRESSED_RGBA_S3TC_DXT${dxt}_EXT`], bytes)
      pack(`bc${i + 1}-rgba-unorm-srgb`, s3s[`COMPRESSED_SRGB_ALPHA_S3TC_DXT${dxt}_EXT`], bytes)
    })
    pack('bc4-r-unorm', rg.COMPRESSED_RED_RGTC1_EXT, 8)
    pack('bc4-r-snorm', rg.COMPRESSED_SIGNED_RED_RGTC1_EXT, 8)
    pack('bc5-rg-unorm', rg.COMPRESSED_RED_GREEN_RGTC2_EXT, 16)
    pack('bc5-rg-snorm', rg.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT, 16)
    pack('bc6h-rgb-ufloat', bp.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT, 16)
    pack('bc6h-rgb-float', bp.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT, 16)
    pack('bc7-rgba-unorm', bp.COMPRESSED_RGBA_BPTC_UNORM_EXT, 16)
    pack('bc7-rgba-unorm-srgb', bp.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT, 16)
  }
  if (etc) {
    for (const [name, key, bytes] of [['etc2-rgb8unorm', 'RGB8_ETC2', 8], ['etc2-rgb8unorm-srgb', 'SRGB8_ETC2', 8], ['etc2-rgb8a1unorm', 'RGB8_PUNCHTHROUGH_ALPHA1_ETC2', 8],
      ['etc2-rgb8a1unorm-srgb', 'SRGB8_PUNCHTHROUGH_ALPHA1_ETC2', 8], ['etc2-rgba8unorm', 'RGBA8_ETC2_EAC', 16], ['etc2-rgba8unorm-srgb', 'SRGB8_ALPHA8_ETC2_EAC', 16],
      ['eac-r11unorm', 'R11_EAC', 8], ['eac-r11snorm', 'SIGNED_R11_EAC', 8], ['eac-rg11unorm', 'RG11_EAC', 16], ['eac-rg11snorm', 'SIGNED_RG11_EAC', 16]]) pack(name, etc['COMPRESSED_' + key], bytes)
  }
  if (astc) for (const key in Object.getPrototypeOf(astc)) {
    const size = /^COMPRESSED_(RGBA|SRGB8_ALPHA8)_ASTC_(\d+)x(\d+)_KHR$/.exec(key)
    if (size) pack(`astc-${size[2]}x${size[3]}-unorm${size[1] === 'RGBA' ? '' : '-srgb'}`, astc[key], 16, +size[2], +size[3])
  }
  return { table, bc, etc: !!etc, astc: !!astc }
}

// The WGSL to GLSL ES 3.00 translator of tools/web/shaders.
async function translator() {
  const module = await WebAssembly.compileStreaming(fetch(new URL('./shaders.wasm', import.meta.url)))
  const encoder = new TextEncoder(), decoder = new TextDecoder(), room = 1 << 20
  let wasm, at
  return code => {
    if (!wasm) {
      wasm = new WebAssembly.Instance(module).exports
      wasm.__wasm_call_ctors()
      at = wasm.blood_alloc(room, 16) >>> 0
    }
    const source = encoder.encode(code)
    let text
    try {
      if (source.length > room) throw Error('The shader is too long')
      new Uint8Array(wasm.memory.buffer, at, source.length).set(source)
      const length = wasm.translate(source.length, at, room)
      if (!length) throw Error('The shader is too long')
      text = decoder.decode(new Uint8Array(wasm.memory.buffer, at, length))
    } catch (error) {
      wasm = undefined // A trap leaves the memory of the module in an unknown state.
      throw Error('WebGL2 shader translation: ' + error.message)
    }
    if (text[0] === 'e') throw Error(text.slice(1))
    const parts = text.split('\0'), made = {}
    for (let i = 0; i + 1 < parts.length; i += 2) {
      made[parts[i][0]] = { code: parts[i].slice(1), names: parts[i + 1].split('\n').filter(Boolean).map(line => line.split(' ')) }
    }
    return made
  }
}

// Gives the adapter and the device, or nothing when the browser has no WebGL2 that can draw our scenes.
export async function openWebGL2(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' })
  if (!gl) return
  if (!gl.getExtension('EXT_color_buffer_float')) throw Error('This browser has WebGL2 without EXT_color_buffer_float, which the app needs.')
  // Firefox gives the card without the extension, and warns when a page asks for it.
  const debug = gl.getParameter(gl.RENDERER) === 'WebKit WebGL' && gl.getExtension('WEBGL_debug_renderer_info')
  const info = { description: gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER), vendor: gl.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR) }
  return { adapter: { info }, device: device(gl, canvas, await translator()) }
}

let serial = 0
function device(gl, canvas, translate) {
  const { table, bc, etc, astc } = formatTable(gl)
  const parallel = gl.getExtension('KHR_parallel_shader_compile'), indexed = gl.getExtension('OES_draw_buffers_indexed')
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic')
  const features = new Set(['depth32float-stencil8', 'rg11b10ufloat-renderable', 'core-features-and-limits'])
  if (bc) features.add('texture-compression-bc')
  if (etc) features.add('texture-compression-etc2')
  if (astc) features.add('texture-compression-astc')
  if (gl.getExtension('OES_texture_float_linear')) features.add('float32-filterable')
  if (gl.getExtension('EXT_float_blend')) features.add('float32-blendable')
  const most = gl.getParameter(gl.MAX_TEXTURE_SIZE)
  const limits = {
    maxTextureDimension1D: most, maxTextureDimension2D: most, maxTextureDimension3D: gl.getParameter(gl.MAX_3D_TEXTURE_SIZE), maxTextureArrayLayers: gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS),
    maxBufferSize: 2 ** 31 - 1, maxUniformBufferBindingSize: gl.getParameter(gl.MAX_UNIFORM_BLOCK_SIZE), maxStorageBufferBindingSize: WIDTH * 16 * most, maxComputeWorkgroupStorageSize: 0,
    maxComputeInvocationsPerWorkgroup: 0, maxComputeWorkgroupSizeX: 0, maxComputeWorkgroupSizeY: 0, maxComputeWorkgroupSizeZ: 0, maxComputeWorkgroupsPerDimension: 0
  }
  const samplesMost = gl.getParameter(gl.MAX_SAMPLES)
  // Depth from 0 to 1 as in WebGPU, without the step through -1 to 1 that loses the precision of a reversed depth buffer.
  const clip = gl.getExtension('EXT_clip_control')
  clip?.clipControlEXT(clip.LOWER_LEFT_EXT, clip.ZERO_TO_ONE_EXT)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.pixelStorei(gl.PACK_ALIGNMENT, 1)
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
  const formatOf = name => table[name] ?? (() => { throw Error(`WebGL2 has no texture format ${name}`) })()

  // ---------- state ----------
  const on = new Map(), units = [], unitSamplers = [], blocks = []
  let unit = -1, program, framebuffer, arrayBuffer, indexBuffer, pipelineState, colorMasks = ''
  const set = (cap, value) => { if (on.get(cap) !== value) { on.set(cap, value); value ? gl.enable(cap) : gl.disable(cap) } }
  function bindTexture(n, target, handle) {
    if (units[n] === handle) return
    if (unit !== n) { gl.activeTexture(gl.TEXTURE0 + n); unit = n }
    // A unit has one place for each target, and a shader reads only the one of its sampler.
    gl.bindTexture(target, handle)
    units[n] = handle
  }
  // For uploads and parameters. Always makes the unit active, as the next call works on it.
  function edit(target, handle) {
    if (unit !== SPARE) { gl.activeTexture(gl.TEXTURE0 + SPARE); unit = SPARE }
    gl.bindTexture(target, handle)
  }
  const bindFramebuffer = handle => { if (framebuffer !== handle) { gl.bindFramebuffer(gl.FRAMEBUFFER, handle); framebuffer = handle } }
  const useProgram = handle => { if (program !== handle) { gl.useProgram(handle); program = handle } }
  function masks(all) { // color masks of all targets: one number or a list
    const key = String(all)
    if (colorMasks === key) return
    colorMasks = key
    const one = (m, i) => i === undefined ? gl.colorMask(!!(m & 1), !!(m & 2), !!(m & 4), !!(m & 8)) : indexed.colorMaskiOES(i, !!(m & 1), !!(m & 2), !!(m & 4), !!(m & 8))
    if (all.every(m => m === all[0])) one(all[0])
    else if (indexed) all.forEach(one)
    else throw Error('This browser has no write mask for each target (OES_draw_buffers_indexed)')
  }

  // ---------- buffers ----------
  class Buffer {
    constructor({ size, usage }) {
      this.size = size
      this.usage = usage
      // The uses that the processor reads. A storage buffer also has a texture.
      // A storage buffer with more than one row of its texture has whole rows, so the first upload fills the texture.
      if (usage & (128 | 256 | 512 | 4 | 1)) this.data = new Uint8Array(usage & 128 && size > WIDTH * 16 ? Math.ceil(size / 16 / WIDTH) * WIDTH * 16 : size + 15 & ~15)
      if (usage & 128) { this.from = 0; this.to = size }
      if (usage & (16 | 32 | 64)) {
        this.target = usage & 16 ? gl.ELEMENT_ARRAY_BUFFER : gl.COPY_WRITE_BUFFER
        this.handle = gl.createBuffer()
        this.bind()
        gl.bufferData(this.target, size, usage & 16 ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW)
      }
    }
    bind() {
      gl.bindBuffer(this.target, this.handle)
      if (this.target === gl.ELEMENT_ARRAY_BUFFER) indexBuffer = this.handle
    }
    write(offset, bytes, from, count) {
      if (offset + count > this.size) throw Error(`A write of ${count} bytes at ${offset} is past the end of a buffer of ${this.size} bytes`)
      if (this.data) {
        this.data.set(bytes.subarray(from, from + count), offset)
        if (this.usage & 128) { this.from = Math.min(this.from, offset); this.to = Math.max(this.to, offset + count) }
      }
      if (this.handle) { this.bind(); gl.bufferSubData(this.target, offset, bytes, from, count) }
    }
    // The storage texture with the newest content.
    texture() {
      const height = Math.max(1, Math.ceil(this.size / 16 / WIDTH))
      if (!this.store) {
        this.store = gl.createTexture()
        edit(gl.TEXTURE_2D, this.store)
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, height === 1 ? Math.max(1, Math.ceil(this.size / 16)) : WIDTH, height)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
        this.words = new Uint32Array(this.data.buffer)
      }
      if (this.from < this.to) {
        edit(gl.TEXTURE_2D, this.store)
        const first = this.from >> 4, last = this.to + 15 >> 4, row = first / WIDTH | 0, end = (last - 1) / WIDTH | 0
        if (row === end) gl.texSubImage2D(gl.TEXTURE_2D, 0, first - row * WIDTH, row, last - first, 1, gl.RGBA_INTEGER, gl.UNSIGNED_INT, this.words, first * 4)
        else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, WIDTH, end - row + 1, gl.RGBA_INTEGER, gl.UNSIGNED_INT, this.words, row * WIDTH * 4)
        this.from = this.size
        this.to = 0
      }
      return this.store
    }
    async mapAsync() { await this.waits }
    getMappedRange() { return this.data.buffer.slice(0, this.size) }
    unmap() {}
    destroy() {
      if (this.handle) gl.deleteBuffer(this.handle)
      if (this.store) { gl.deleteTexture(this.store); forget(this.store) }
      if (arrayBuffer === this.handle) arrayBuffer = undefined
      if (indexBuffer === this.handle) indexBuffer = undefined
      for (let i = 0; i < attributes.length; i++) if (attributes[i]?.handle === this.handle) attributes[i] = undefined
      for (let i = 0; i < blocks.length; i++) if (blocks[i]?.buffer === this) blocks[i] = undefined
    }
  }
  const forget = handle => { for (let i = 0; i < units.length; i++) if (units[i] === handle) units[i] = undefined }

  // ---------- textures ----------
  class Texture {
    constructor({ size, mipLevelCount = 1, sampleCount = 1, dimension = '2d', format, usage }) {
      if (Array.isArray(size)) size = { width: size[0], height: size[1], depthOrArrayLayers: size[2] }
      this.id = ++serial
      this.width = size.width
      this.height = size.height ?? 1
      this.layers = size.depthOrArrayLayers ?? 1
      this.levels = mipLevelCount
      this.samples = Math.min(sampleCount, samplesMost)
      this.dimension = dimension
      this.format = format
      this.usage = usage
      this.info = formatOf(format)
      // Grows with each change, for the copies of it.
      this.version = 1
    }
    // The target stays open until the first use, because a cube and an array are the same in WebGPU.
    get handle() {
      if (this.made) return this.made
      const [internal] = this.info
      if (this.samples > 1) {
        this.made = gl.createRenderbuffer()
        gl.bindRenderbuffer(gl.RENDERBUFFER, this.made)
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.samples, internal, this.width, this.height)
        return this.made
      }
      this.target ??= this.dimension === '3d' ? gl.TEXTURE_3D : this.layers === 6 && this.width === this.height ? gl.TEXTURE_CUBE_MAP : this.layers > 1 ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D
      this.made = gl.createTexture()
      edit(this.target, this.made)
      if (this.target === gl.TEXTURE_3D || this.target === gl.TEXTURE_2D_ARRAY) gl.texStorage3D(this.target, this.levels, internal, this.width, this.height, this.layers)
      else gl.texStorage2D(this.target, this.levels, internal, this.width, this.height)
      this.base = 0
      this.top = 1000
      return this.made
    }
    createView(options = {}) { return new View(this, options) }
    destroy() {
      if (this.made) {
        if (this.samples > 1) gl.deleteRenderbuffer(this.made)
        else { gl.deleteTexture(this.made); forget(this.made) }
      }
      for (const key of this.frames ?? []) { const f = frames.get(key); if (f) { gl.deleteFramebuffer(f); frames.delete(key); if (framebuffer === f) framebuffer = undefined } }
      for (const copy of this.copies?.values() ?? []) copy.destroy()
      this.twin?.destroy()
    }
  }
  class View {
    constructor(texture, { baseMipLevel = 0, mipLevelCount, baseArrayLayer = 0, arrayLayerCount, dimension, format }) {
      this.texture = texture
      this.level = baseMipLevel
      this.levels = mipLevelCount ?? texture.levels - baseMipLevel
      this.layer = baseArrayLayer
      this.dimension = dimension ?? (texture.dimension === '3d' ? '3d' : texture.layers > 1 ? '2d-array' : '2d')
      this.layers = arrayLayerCount ?? (this.dimension === '2d' ? 1 : texture.layers - baseArrayLayer)
      if (!texture.made && texture.layers > 1 && texture.dimension !== '3d') {
        if (this.dimension === 'cube') texture.target = gl.TEXTURE_CUBE_MAP
        else if (this.dimension === '2d-array' && texture.usage & 4) texture.target ??= gl.TEXTURE_2D_ARRAY
      }
      this.format = format && format !== texture.format ? format : undefined
    }
    // The texture that an attachment or a shader uses: the canvas has one for each of its two formats.
    get real() { return this.format ? twin(this.texture, this.format) : this.texture.twin ? current(this.texture) : this.texture }
  }
  // The canvas texture as the other format. Both hold the same bytes, and only the last one that a pass drew is new.
  function twin(texture, format) {
    if (!texture.twin) {
      texture.twin = new Texture({ size: [texture.width, texture.height], format, usage: texture.usage })
      texture.twin.version = 0
    }
    if (texture.version > texture.twin.version) { if (texture.drawn) convert(texture, texture.twin); texture.twin.version = texture.version }
    return texture.twin
  }
  function current(texture) {
    if (texture.twin.version > texture.version) { convert(texture.twin, texture); texture.version = texture.twin.version }
    return texture
  }
  const frames = new Map()
  // A framebuffer for colors [[texture, level, layer]] and a depth texture of the same form.
  function frame(colors, depth) {
    let key = ''
    for (const c of colors) key += c ? `${c[0].id}.${c[1]}.${c[2]},` : ','
    if (depth) key += `d${depth[0].id}.${depth[1]}.${depth[2]}`
    let made = frames.get(key)
    if (made) { bindFramebuffer(made); return made }
    made = gl.createFramebuffer()
    frames.set(key, made)
    const handles = [...colors, depth].map(c => c?.[0].handle)
    bindFramebuffer(made)
    const attach = (point, [texture, level, layer], handle) => {
      (texture.frames ??= new Set()).add(key)
      if (texture.samples > 1) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, point, gl.RENDERBUFFER, handle)
      else if (texture.target === gl.TEXTURE_2D) gl.framebufferTexture2D(gl.FRAMEBUFFER, point, gl.TEXTURE_2D, handle, level)
      else if (texture.target === gl.TEXTURE_CUBE_MAP) gl.framebufferTexture2D(gl.FRAMEBUFFER, point, gl.TEXTURE_CUBE_MAP_POSITIVE_X + layer, handle, level)
      else gl.framebufferTextureLayer(gl.FRAMEBUFFER, point, handle, level, layer)
    }
    colors.forEach((c, i) => { if (c) attach(gl.COLOR_ATTACHMENT0 + i, c, handles[i]) })
    if (depth) attach(depth[0].info[5] ? gl.DEPTH_STENCIL_ATTACHMENT : gl.DEPTH_ATTACHMENT, depth, handles.at(-1))
    gl.drawBuffers(colors.length ? colors.map((c, i) => c ? gl.COLOR_ATTACHMENT0 + i : gl.NONE) : [gl.NONE])
    if (!colors.length) gl.readBuffer(gl.NONE)
    return made
  }
  // Copies a region between two places [texture, level, layer] of the same size. Also resolves samples.
  function blit(from, to, x = 0, y = 0, tx = 0, ty = 0, width = Math.max(1, to[0].width >> to[1]), height = Math.max(1, to[0].height >> to[1])) {
    const deep = from[0].info[4] === 'd'
    const source = deep ? frame([], from) : frame([from]), target = deep ? frame([], to) : frame([to])
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, source)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, target)
    set(gl.SCISSOR_TEST, false)
    gl.blitFramebuffer(x, y, x + width, y + height, tx, ty, tx + width, ty + height,
      deep ? from[0].info[5] ? gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT : gl.DEPTH_BUFFER_BIT : gl.COLOR_BUFFER_BIT, gl.NEAREST)
    framebuffer = undefined
  }
  // The texture that a shader can read through a sampler of this target.
  function readable(view, target) {
    const texture = view.real
    if (texture.samples === 1) {
      texture.handle
      if (texture.target === target) return texture
    }
    // Another target, or samples: a copy, made again after each change.
    // ponytail: a copy for each such view. Mipmaps of a cube and the faces of a shadow map need it, and they are small.
    const key = `${target}.${view.level}.${view.layer}`, copies = texture.copies ??= new Map()
    let copy = copies.get(key)
    const layers = target === gl.TEXTURE_2D ? 1 : view.layers, levels = texture.samples > 1 ? 1 : view.levels
    if (!copy) {
      copy = new Texture({ size: [Math.max(1, texture.width >> view.level), Math.max(1, texture.height >> view.level), layers], mipLevelCount: levels, format: texture.format, usage: 20 })
      copy.target = target
      copy.version = 0
      copies.set(key, copy)
    }
    if (copy.version !== texture.version) {
      const before = framebuffer, cut = on.get(gl.SCISSOR_TEST)
      for (let level = 0; level < levels; level++) for (let layer = 0; layer < layers; layer++) blit([texture, view.level + level, view.layer + layer], [copy, level, layer])
      bindFramebuffer(before)
      set(gl.SCISSOR_TEST, cut) // The pass goes on after the copy.
      copy.version = texture.version
    }
    return copy
  }

  // ---------- the canvas ----------
  let quads
  function quad(source, mode, flip) {
    if (!quads) {
      const handle = gl.createProgram()
      for (const [type, code] of [[gl.VERTEX_SHADER, 'void main() { gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0); }'],
        [gl.FRAGMENT_SHADER, `uniform sampler2D source; uniform int mode; uniform int flip; out vec4 color;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  if (flip > 0) at.y = flip - 1 - at.y;
  color = texelFetch(source, at, 0);
  if (mode == 1) color.rgb = mix(1.055 * pow(color.rgb, vec3(1.0 / 2.4)) - 0.055, color.rgb * 12.92, vec3(lessThanEqual(color.rgb, vec3(0.0031308))));
  if (mode == 2) color.rgb = mix(pow((color.rgb + 0.055) / 1.055, vec3(2.4)), color.rgb / 12.92, vec3(lessThanEqual(color.rgb, vec3(0.04045))));
}`]]) {
        const shader = gl.createShader(type)
        gl.shaderSource(shader, '#version 300 es\nprecision highp float;\n' + code)
        gl.compileShader(shader)
        gl.attachShader(handle, shader)
      }
      gl.linkProgram(handle)
      quads = { handle, mode: gl.getUniformLocation(handle, 'mode'), flip: gl.getUniformLocation(handle, 'flip') }
    }
    useProgram(quads.handle)
    gl.uniform1i(quads.mode, mode)
    gl.uniform1i(quads.flip, flip)
    const handle = source.handle
    gl.bindSampler(0, null)
    unitSamplers[0] = null
    bindTexture(0, gl.TEXTURE_2D, handle)
    // texelFetch needs a complete texture, and the default filter wants all levels.
    edit(gl.TEXTURE_2D, handle)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    for (const cap of [gl.DEPTH_TEST, gl.STENCIL_TEST, gl.CULL_FACE, gl.BLEND, gl.SCISSOR_TEST, gl.POLYGON_OFFSET_FILL, gl.SAMPLE_ALPHA_TO_COVERAGE]) set(cap, false)
    masks([15])
    pipelineState = undefined
    for (let i = 0; i < attributes.length; i++) if (attributes[i]) { gl.disableVertexAttribArray(i); attributes[i] = undefined }
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const isSRGB = texture => texture.format.endsWith('-srgb')
  function convert(from, to) {
    const before = framebuffer
    frame([[to, 0, 0]])
    gl.viewport(0, 0, to.width, to.height)
    quad(from, isSRGB(from) ? 1 : 2, 0)
    bindFramebuffer(before)
  }
  const contexts = []
  // The part of a GPUCanvasContext that exec.js uses. One WebGL2 context draws all canvases of the app.
  function canvasContext(element) {
    const context = {
      configure({ format }) { this.format = format },
      unconfigure() { this.texture?.destroy(); this.texture = undefined },
      getCurrentTexture() {
        const { width, height } = element
        if (this.texture?.width !== width || this.texture.height !== height) {
          this.texture?.destroy()
          this.texture = new Texture({ size: [width, height], format: this.format, usage: 23 })
        }
        this.shown = false
        // The pictures go to the canvases in the order of their last draws.
        contexts.push(...contexts.splice(contexts.indexOf(this), 1))
        return this.texture
      },
      // Turns the picture around, because the first row of a WebGL2 canvas is at the bottom.
      present() {
        if (!this.texture || this.shown) return
        this.shown = true
        const t = this.texture, last = t.twin && t.twin.version >= t.version ? t.twin : t
        if (element !== canvas) return show(element, last)
        bindFramebuffer(null)
        gl.viewport(0, 0, t.width, t.height)
        quad(last, isSRGB(last) ? 1 : 0, t.height)
      }
    }
    contexts.push(context)
    return context
  }
  // ponytail: another canvas gets its picture through the processor. A bitmap of the WebGL2 canvas is faster when this is slow.
  function show(element, texture) {
    const picture = new ImageData(texture.width, texture.height)
    frame([[texture, 0, 0]])
    gl.readPixels(0, 0, texture.width, texture.height, gl.RGBA, gl.UNSIGNED_BYTE, picture.data)
    const d = picture.data
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i + 3] < 255) for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * 255 / d[i + 3]
    element.getContext('2d').putImageData(picture, 0, 0)
  }

  // ---------- pipelines ----------
  const TOPOLOGY = { 'point-list': gl.POINTS, 'line-list': gl.LINES, 'line-strip': gl.LINE_STRIP, 'triangle-list': gl.TRIANGLES, 'triangle-strip': gl.TRIANGLE_STRIP }
  const COMPARE = { never: gl.NEVER, less: gl.LESS, equal: gl.EQUAL, 'less-equal': gl.LEQUAL, greater: gl.GREATER, 'not-equal': gl.NOTEQUAL, 'greater-equal': gl.GEQUAL, always: gl.ALWAYS }
  const STENCIL = { keep: gl.KEEP, zero: gl.ZERO, replace: gl.REPLACE, invert: gl.INVERT, 'increment-clamp': gl.INCR, 'decrement-clamp': gl.DECR, 'increment-wrap': gl.INCR_WRAP, 'decrement-wrap': gl.DECR_WRAP }
  const EQUATION = { add: gl.FUNC_ADD, subtract: gl.FUNC_SUBTRACT, 'reverse-subtract': gl.FUNC_REVERSE_SUBTRACT, min: gl.MIN, max: gl.MAX }
  const FACTOR = { zero: gl.ZERO, one: gl.ONE, src: gl.SRC_COLOR, 'one-minus-src': gl.ONE_MINUS_SRC_COLOR, 'src-alpha': gl.SRC_ALPHA, 'one-minus-src-alpha': gl.ONE_MINUS_SRC_ALPHA, dst: gl.DST_COLOR,
    'one-minus-dst': gl.ONE_MINUS_DST_COLOR, 'dst-alpha': gl.DST_ALPHA, 'one-minus-dst-alpha': gl.ONE_MINUS_DST_ALPHA, 'src-alpha-saturated': gl.SRC_ALPHA_SATURATE, constant: gl.CONSTANT_COLOR, 'one-minus-constant': gl.ONE_MINUS_CONSTANT_COLOR }
  const ADDRESS = { 'clamp-to-edge': gl.CLAMP_TO_EDGE, repeat: gl.REPEAT, 'mirror-repeat': gl.MIRRORED_REPEAT }
  const SAMPLERS = { [gl.SAMPLER_2D]: gl.TEXTURE_2D, [gl.SAMPLER_2D_SHADOW]: gl.TEXTURE_2D, [gl.INT_SAMPLER_2D]: gl.TEXTURE_2D, [gl.UNSIGNED_INT_SAMPLER_2D]: gl.TEXTURE_2D, [gl.SAMPLER_3D]: gl.TEXTURE_3D,
    [gl.INT_SAMPLER_3D]: gl.TEXTURE_3D, [gl.UNSIGNED_INT_SAMPLER_3D]: gl.TEXTURE_3D, [gl.SAMPLER_CUBE]: gl.TEXTURE_CUBE_MAP, [gl.SAMPLER_CUBE_SHADOW]: gl.TEXTURE_CUBE_MAP,
    [gl.SAMPLER_2D_ARRAY]: gl.TEXTURE_2D_ARRAY, [gl.SAMPLER_2D_ARRAY_SHADOW]: gl.TEXTURE_2D_ARRAY, [gl.INT_SAMPLER_2D_ARRAY]: gl.TEXTURE_2D_ARRAY, [gl.UNSIGNED_INT_SAMPLER_2D_ARRAY]: gl.TEXTURE_2D_ARRAY }
  const SHAPE = { float32: [gl.FLOAT, 4], float16: [gl.HALF_FLOAT, 2], uint8: [gl.UNSIGNED_BYTE, 1, 1], sint8: [gl.BYTE, 1, 1], uint16: [gl.UNSIGNED_SHORT, 2, 1], sint16: [gl.SHORT, 2, 1], uint32: [gl.UNSIGNED_INT, 4, 1],
    sint32: [gl.INT, 4, 1], unorm8: [gl.UNSIGNED_BYTE, 1, 0, 1], snorm8: [gl.BYTE, 1, 0, 1], unorm16: [gl.UNSIGNED_SHORT, 2, 0, 1], snorm16: [gl.SHORT, 2, 0, 1] }
  function attribute({ shaderLocation, offset, format }, { arrayStride, stepMode }, slot) {
    const [, kind, count] = /^(\D+\d+)(?:x(\d))?$/.exec(format) ?? [], shape = SHAPE[kind]
    if (!shape) throw Error('WebGL2 has no vertex format ' + format)
    const instanced = stepMode === 'instance'
    return { location: shaderLocation, offset, slot, count: +(count ?? 1), type: shape[0], integer: !!shape[2], normal: !!shape[3], stride: arrayStride, instanced, divisor: !arrayStride ? 0x3fffffff : instanced ? 1 : 0 }
  }
  const shaders = new Map() // WebGL2 shaders and programs by their code, because many pipelines share them
  function shader(type, code) {
    let made = shaders.get(code)
    if (!made) {
      made = gl.createShader(type)
      gl.shaderSource(made, clip ? code.replace('gl_Position.z * 2.0 - gl_Position.w', 'gl_Position.z') : code)
      gl.compileShader(made)
      shaders.set(code, made)
    }
    return made
  }
  const EMPTY = '#version 300 es\nvoid main() {}\n'
  const programs = new Map()
  async function link(vertex, fragment) {
    const key = vertex.code + (fragment?.code ?? '')
    let made = programs.get(key)
    if (made) return made
    made = linked(vertex, fragment)
    programs.set(key, made)
    return made
  }
  async function linked(vertex, fragment) {
    const handle = gl.createProgram(), stages = [shader(gl.VERTEX_SHADER, vertex.code), shader(gl.FRAGMENT_SHADER, fragment?.code ?? EMPTY)]
    for (const stage of stages) gl.attachShader(handle, stage)
    gl.linkProgram(handle)
    if (parallel) while (!gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR) && !gl.isContextLost()) await new Promise(done => setTimeout(done, 1))
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
      const log = stages.map(stage => gl.getShaderInfoLog(stage)).join('') + gl.getProgramInfoLog(handle)
      gl.deleteProgram(handle)
      throw Error('WebGL2 shader: ' + log.trim())
    }
    const types = new Map()
    for (let i = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS); i--;) { const { name, type } = gl.getActiveUniform(handle, i); types.set(name, type) }
    const textures = [], uniforms = []
    useProgram(handle)
    for (const [kind, name, group, binding, samplerGroup, samplerBinding] of [...vertex.names, ...fragment?.names ?? []]) {
      if (kind === 't') {
        const type = types.get(name)
        if (type === undefined) continue // The browser removed a texture that the shader does not need.
        gl.uniform1i(gl.getUniformLocation(handle, name), textures.length)
        textures.push({ group: +group, binding: +binding, target: SAMPLERS[type], samplerGroup: +samplerGroup, samplerBinding: +samplerBinding })
      } else {
        const index = gl.getUniformBlockIndex(handle, name)
        if (index === gl.INVALID_INDEX) continue
        gl.uniformBlockBinding(handle, index, uniforms.length)
        uniforms.push({ group: +group, binding: +binding })
      }
    }
    if (textures.length > SPARE) throw Error(`WebGL2 shader: ${textures.length} textures are too many`)
    return { handle, textures, uniforms, first: gl.getUniformLocation(handle, 'naga_vs_first_instance'), firstValue: 0 }
  }
  async function renderPipeline({ vertex, fragment, primitive, multisample, depthStencil }) {
    const code = vertex.module.made('v')
    const attributes = vertex.buffers.flatMap((buffer, slot) => buffer.attributes.map(a => attribute(a, buffer, slot)))
    const made = await link(code, fragment?.module.made('f'))
    const targets = fragment?.targets ?? []
    const blends = targets.map(t => t.blend && [EQUATION[t.blend.color.operation], EQUATION[t.blend.alpha.operation], FACTOR[t.blend.color.srcFactor], FACTOR[t.blend.color.dstFactor], FACTOR[t.blend.alpha.srcFactor], FACTOR[t.blend.alpha.dstFactor]])
    const same = blends.every(b => String(b) === String(blends[0]))
    if (!same && !indexed) throw Error('This browser has no blend state for each target (OES_draw_buffers_indexed)')
    return {
      ...made, program: made, attributes, topology: TOPOLOGY[primitive.topology], cull: { none: 0, front: gl.FRONT, back: gl.BACK }[primitive.cullMode],
      // The vertex shader turns y around, and that turns each triangle around.
      front: primitive.frontFace === 'cw' ? gl.CCW : gl.CW, coverage: multisample.alphaToCoverageEnabled, blends, same,
      writes: targets.length ? targets.map(t => t.writeMask) : [15], depth: depthStencil && {
        test: depthStencil.depthCompare !== 'always' || depthStencil.depthWriteEnabled, write: depthStencil.depthWriteEnabled, compare: COMPARE[depthStencil.depthCompare],
        bias: depthStencil.depthBias, slope: depthStencil.depthBiasSlopeScale, compareStencil: COMPARE[depthStencil.stencilFront.compare],
        ops: [STENCIL[depthStencil.stencilFront.failOp], STENCIL[depthStencil.stencilFront.depthFailOp], STENCIL[depthStencil.stencilFront.passOp]],
        stencil: !!table[depthStencil.format][5] && (depthStencil.stencilFront.compare !== 'always' || ['failOp', 'depthFailOp', 'passOp'].some(k => depthStencil.stencilFront[k] !== 'keep')),
        readMask: depthStencil.stencilReadMask, writeMask: depthStencil.stencilWriteMask
      }
    }
  }

  // ---------- passes ----------
  const attributes = [] // what each vertex attribute reads now
  let pass
  function attachment(view) {
    const texture = view.real
    return [texture, view.level, view.layer]
  }
  function changed(texture) {
    texture.version++
    texture.drawn = true
  }
  class RenderPass {
    constructor({ colorAttachments, depthStencilAttachment, occlusionQuerySet }) {
      const colors = colorAttachments.map(a => { const c = attachment(a.view); if (a.depthSlice !== undefined) c[2] = a.depthSlice; return c })
      const depth = depthStencilAttachment && attachment(depthStencilAttachment.view)
      this.colors = colorAttachments
      this.depth = depthStencilAttachment
      this.queries = occlusionQuerySet
      this.groups = []
      this.vertices = []
      this.reference = 0
      this.target = frame(colors, depth)
      const [texture, level] = colors[0] ?? depth
      this.width = Math.max(1, texture.width >> level)
      this.height = Math.max(1, texture.height >> level)
      gl.viewport(0, 0, this.width, this.height)
      gl.depthRange(0, 1)
      set(gl.SCISSOR_TEST, false)
      masks([15])
      gl.depthMask(true)
      gl.stencilMask(0xffffffff)
      pipelineState = undefined
      colorAttachments.forEach(({ loadOp, clearValue: c }, i) => {
        changed(colors[i][0])
        if (loadOp !== 'clear') return
        const value = [c.r, c.g, c.b, c.a], kind = colors[i][0].info[4]
        if (kind === 'u') gl.clearBufferuiv(gl.COLOR, i, value)
        else if (kind === 'i') gl.clearBufferiv(gl.COLOR, i, value)
        else gl.clearBufferfv(gl.COLOR, i, value)
      })
      if (depth) {
        const a = depthStencilAttachment
        depth[0].version++
        const clearDepth = a.depthLoadOp === 'clear', clearStencil = depth[0].info[5] && a.stencilLoadOp === 'clear'
        if (clearDepth && clearStencil) gl.clearBufferfi(gl.DEPTH_STENCIL, 0, a.depthClearValue, a.stencilClearValue)
        else if (clearDepth) gl.clearBufferfv(gl.DEPTH, 0, [a.depthClearValue])
        else if (clearStencil) gl.clearBufferiv(gl.STENCIL, 0, [a.stencilClearValue])
      }
      pass = this
    }
    end() {
      const gone = []
      let resolved = false
      this.colors.forEach((a, i) => {
        if (a.resolveTarget) {
          const to = attachment(a.resolveTarget)
          blit(attachment(a.view), to)
          changed(to[0])
          resolved = true
        }
        if (a.storeOp === 'discard') gone.push(gl.COLOR_ATTACHMENT0 + i)
      })
      if (this.depth?.depthStoreOp === 'discard' && this.depth.stencilStoreOp !== 'store') gone.push(attachment(this.depth.view)[0].info[5] ? gl.DEPTH_STENCIL_ATTACHMENT : gl.DEPTH_ATTACHMENT)
      if (gone.length) { if (resolved) bindFramebuffer(this.target); gl.invalidateFramebuffer(gl.FRAMEBUFFER, gone) }
      pass = undefined
    }
    setPipeline(pipeline) { this.pipeline = pipeline; this.fresh = this.bound = false }
    setBindGroup(index, group) { if (this.groups[index] !== group) { this.groups[index] = group; this.bound = false } }
    setVertexBuffer(slot, buffer, offset) { this.vertices[slot] = { buffer, offset } }
    setIndexBuffer(buffer, format, offset) { this.index = buffer; this.wide = format === 'uint32'; this.indexOffset = offset }
    setViewport(x, y, width, height, near, far) { gl.viewport(x, y, width, height); gl.depthRange(near, far) }
    setScissorRect(x, y, width, height) {
      const whole = !x && !y && width === this.width && height === this.height
      set(gl.SCISSOR_TEST, !whole)
      if (!whole) gl.scissor(x, y, width, height)
    }
    setStencilReference(value) { this.reference = value; this.fresh = false; pipelineState = undefined }
    setBlendConstant({ r, g, b, a }) { gl.blendColor(r, g, b, a) }
    state(p) {
      this.fresh = true
      useProgram(p.handle)
      if (pipelineState === p) return
      pipelineState = p
      set(gl.CULL_FACE, !!p.cull)
      if (p.cull) gl.cullFace(p.cull)
      gl.frontFace(p.front)
      set(gl.SAMPLE_ALPHA_TO_COVERAGE, p.coverage)
      const d = p.depth
      set(gl.DEPTH_TEST, !!d?.test)
      if (d) {
        gl.depthMask(d.write)
        gl.depthFunc(d.compare)
        const bias = !!(d.bias || d.slope)
        set(gl.POLYGON_OFFSET_FILL, bias)
        if (bias) gl.polygonOffset(d.slope, d.bias)
      }
      set(gl.STENCIL_TEST, !!d?.stencil)
      if (d?.stencil) {
        gl.stencilFunc(d.compareStencil, this.reference, d.readMask)
        gl.stencilOp(...d.ops)
        gl.stencilMask(d.writeMask)
      }
      masks(p.writes)
      if (p.same) {
        const b = p.blends[0]
        set(gl.BLEND, !!b)
        if (b) { gl.blendEquationSeparate(b[0], b[1]); gl.blendFuncSeparate(b[2], b[3], b[4], b[5]) }
      } else {
        on.delete(gl.BLEND)
        p.blends.forEach((b, i) => {
          b ? indexed.enableiOES(gl.BLEND, i) : indexed.disableiOES(gl.BLEND, i)
          if (b) { indexed.blendEquationSeparateiOES(i, b[0], b[1]); indexed.blendFuncSeparateiOES(i, b[2], b[3], b[4], b[5]) }
        })
      }
    }
    resources(p) {
      this.bound = true
      for (let n = 0; n < p.uniforms.length; n++) {
        const { group, binding } = p.uniforms[n], { buffer, offset, size } = this.groups[group][binding], old = blocks[n]
        if (old && old.buffer === buffer && old.offset === offset) continue
        gl.bindBufferRange(gl.UNIFORM_BUFFER, n, buffer.handle, offset, size ?? buffer.size - offset)
        blocks[n] = { buffer, offset }
      }
      for (let n = 0; n < p.textures.length; n++) {
        const t = p.textures[n], resource = this.groups[t.group][t.binding]
        if (!resource.texture || resource.buffer) {
          if (resource.offset) throw Error('WebGL2 reads a storage buffer only from its start')
          bindTexture(n, gl.TEXTURE_2D, resource.buffer.texture())
          if (unitSamplers[n]) { gl.bindSampler(n, null); unitSamplers[n] = null }
          continue
        }
        const texture = readable(resource, t.target), own = texture === resource.real
        const base = own ? resource.level : 0, top = own ? resource.level + resource.levels - 1 : texture.levels - 1
        if (texture.base !== base || texture.top !== top) {
          // ponytail: the levels belong to the texture, so one draw cannot read two different level ranges of it.
          edit(texture.target, texture.handle)
          gl.texParameteri(texture.target, gl.TEXTURE_BASE_LEVEL, base)
          gl.texParameteri(texture.target, gl.TEXTURE_MAX_LEVEL, top)
          texture.base = base
          texture.top = top
        }
        bindTexture(n, t.target, texture.handle)
        // A texture that the shader only loads has no sampler, and WebGL2 wants nearest filters then.
        let sampler = t.samplerGroup >= 0 ? this.groups[t.samplerGroup][t.samplerBinding] : nearest()
        // A depth texture without a comparison has no linear filter.
        if (texture.info[4] === 'd' && !sampler.compare) sampler = nearest()
        if (unitSamplers[n] !== sampler.handle) { gl.bindSampler(n, sampler.handle); unitSamplers[n] = sampler.handle }
      }
    }
    prepare(firstInstance, baseVertex) {
      const p = this.pipeline
      // A copy for a shader (see readable) and the picture of another canvas change the state, so the resources come first.
      if (!this.bound) this.resources(p)
      if (!this.fresh || pipelineState !== p) this.state(p)
      bindFramebuffer(this.target)
      if (p.first && p.program.firstValue !== firstInstance) { gl.uniform1ui(p.first, firstInstance); p.program.firstValue = firstInstance }
      let used = 0
      for (const a of p.attributes) {
        const { buffer, offset } = this.vertices[a.slot], at = offset + a.offset + (a.instanced ? firstInstance : baseVertex) * a.stride
        used |= 1 << a.location
        const old = attributes[a.location]
        if (old && old.handle === buffer.handle && old.at === at && old.stride === a.stride && old.type === a.type && old.count === a.count && old.divisor === a.divisor && old.integer === a.integer) continue
        if (arrayBuffer !== buffer.handle) { gl.bindBuffer(gl.ARRAY_BUFFER, buffer.handle); arrayBuffer = buffer.handle }
        if (!old) gl.enableVertexAttribArray(a.location)
        if (old?.divisor !== a.divisor) gl.vertexAttribDivisor(a.location, a.divisor)
        if (a.integer) gl.vertexAttribIPointer(a.location, a.count, a.type, a.stride, at)
        else gl.vertexAttribPointer(a.location, a.count, a.type, a.normal, a.stride, at)
        attributes[a.location] = { handle: buffer.handle, at, stride: a.stride, type: a.type, count: a.count, divisor: a.divisor, integer: a.integer }
      }
      for (let i = 0; i < attributes.length; i++) if (attributes[i] && !(used & 1 << i)) { gl.disableVertexAttribArray(i); gl.vertexAttribDivisor(i, 0); attributes[i] = undefined }
      return p
    }
    draw(count, instances, first, firstInstance) {
      if (!count || !instances) return
      gl.drawArraysInstanced(this.prepare(firstInstance, 0).topology, first, count, instances)
    }
    drawIndexed(count, instances, first, baseVertex, firstInstance) {
      if (!count || !instances) return
      const { topology } = this.prepare(firstInstance, baseVertex)
      if (indexBuffer !== this.index.handle) this.index.bind()
      gl.drawElementsInstanced(topology, count, this.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, this.indexOffset + first * (this.wide ? 4 : 2), instances)
    }
    drawIndirect(buffer, offset) { this.draw(...new Uint32Array(buffer.data.buffer, offset, 4)) }
    drawIndexedIndirect(buffer, offset) { const [count, instances, first, base, instance] = new Uint32Array(buffer.data.buffer, offset, 5); this.drawIndexed(count, instances, first, base | 0, instance) }
    beginOcclusionQuery(index) {
      const query = gl.createQuery()
      gl.beginQuery(gl.ANY_SAMPLES_PASSED, query)
      this.queries.asked[index] = query
    }
    endOcclusionQuery() { gl.endQuery(gl.ANY_SAMPLES_PASSED) }
  }
  let nearestSampler
  const nearest = () => nearestSampler ??= sampler({ magFilter: 'nearest', minFilter: 'nearest', mipmapFilter: 'nearest' })
  function sampler({ maxAnisotropy = 1, lodMinClamp = 0, lodMaxClamp = 32, addressModeU = 'clamp-to-edge', addressModeV = 'clamp-to-edge', addressModeW = 'clamp-to-edge', magFilter = 'nearest', minFilter = 'nearest', mipmapFilter = 'nearest', compare }) {
    const handle = gl.createSampler(), p = (name, value) => gl.samplerParameteri(handle, name, value)
    p(gl.TEXTURE_WRAP_S, ADDRESS[addressModeU])
    p(gl.TEXTURE_WRAP_T, ADDRESS[addressModeV])
    p(gl.TEXTURE_WRAP_R, ADDRESS[addressModeW])
    p(gl.TEXTURE_MAG_FILTER, gl[magFilter.toUpperCase()])
    p(gl.TEXTURE_MIN_FILTER, gl[`${minFilter}_mipmap_${mipmapFilter}`.toUpperCase()])
    gl.samplerParameterf(handle, gl.TEXTURE_MIN_LOD, lodMinClamp)
    gl.samplerParameterf(handle, gl.TEXTURE_MAX_LOD, lodMaxClamp)
    if (compare) { p(gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); p(gl.TEXTURE_COMPARE_FUNC, COMPARE[compare]) }
    if (anisotropy && maxAnisotropy > 1) gl.samplerParameterf(handle, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(maxAnisotropy, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    return { handle, compare, destroy() { gl.deleteSampler(handle); for (let i = 0; i < unitSamplers.length; i++) if (unitSamplers[i] === handle) unitSamplers[i] = undefined } }
  }

  // ---------- copies ----------
  const origin = o => o ? Array.isArray(o) ? { x: o[0] ?? 0, y: o[1] ?? 0, z: o[2] ?? 0 } : o : { x: 0, y: 0, z: 0 }
  const extent = e => Array.isArray(e) ? { width: e[0], height: e[1] ?? 1, depthOrArrayLayers: e[2] ?? 1 } : e
  // The bytes as the array type that WebGL2 wants for the texel type.
  function typed(type, bytes) {
    const Kind = type === gl.UNSIGNED_BYTE ? Uint8Array : type === gl.BYTE ? Int8Array : type === gl.UNSIGNED_SHORT || type === gl.HALF_FLOAT ? Uint16Array : type === gl.SHORT ? Int16Array
      : type === gl.FLOAT ? Float32Array : type === gl.INT ? Int32Array : Uint32Array
    const step = Kind.BYTES_PER_ELEMENT
    if (bytes.byteOffset % step) bytes = bytes.slice()
    return new Kind(bytes.buffer, bytes.byteOffset, bytes.byteLength / step | 0)
  }
  function writeTexture({ texture, mipLevel = 0, origin: o }, bytes, { offset = 0, bytesPerRow, rowsPerImage }, size) {
    if (bytes instanceof ArrayBuffer) bytes = new Uint8Array(bytes)
    const { x, y, z } = origin(o), { width, height, depthOrArrayLayers: layers } = extent(size), [internal, format, type, texel, kind] = texture.info
    const packed = kind === 'c', bw = packed ? format : 1, bh = packed ? type : 1
    const line = Math.ceil(width / bw) * texel, rows = Math.ceil(height / bh), step = bytesPerRow ?? line, image = step * (rowsPerImage ?? rows)
    const handle = texture.handle, flat = texture.target === gl.TEXTURE_2D || texture.target === gl.TEXTURE_CUBE_MAP
    if (offset + image * (layers - 1) + step * (rows - 1) + line > bytes.byteLength) throw Error(`The data of a texture write is too short: ${bytes.byteLength} bytes`)
    edit(texture.target, handle)
    for (let layer = 0; layer < layers; layer++) {
      const target = texture.target === gl.TEXTURE_CUBE_MAP ? gl.TEXTURE_CUBE_MAP_POSITIVE_X + z + layer : texture.target
      const start = offset + layer * image
      if (packed) {
        let data = bytes.subarray(start, start + step * (rows - 1) + line)
        if (step !== line) { data = new Uint8Array(line * rows); for (let r = 0; r < rows; r++) data.set(bytes.subarray(start + r * step, start + r * step + line), r * line) }
        // A level below the block size has its own size, and not a whole block.
        const w = Math.min(width, Math.max(1, texture.width >> mipLevel) - x), h = Math.min(height, Math.max(1, texture.height >> mipLevel) - y)
        if (flat) gl.compressedTexSubImage2D(target, mipLevel, x, y, w, h, internal, data)
        else gl.compressedTexSubImage3D(target, mipLevel, x, y, z + layer, w, h, 1, internal, data)
        continue
      }
      gl.pixelStorei(gl.UNPACK_ROW_LENGTH, step % texel ? 0 : step / texel)
      const data = typed(type, bytes.subarray(start, start + step * (rows - 1) + line))
      if (flat) gl.texSubImage2D(target, mipLevel, x, y, width, height, format, type, data)
      else gl.texSubImage3D(target, mipLevel, x, y, z + layer, width, height, 1, format, type, data)
      gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0)
    }
    changed(texture)
  }
  const realOf = texture => texture.twin ? current(texture) : texture
  function copyTextureToTexture(from, to, size) {
    const a = origin(from.origin), b = origin(to.origin), { width, height, depthOrArrayLayers: layers } = extent(size)
    const source = realOf(from.texture)
    // WebGPU copies the bytes between a format and its sRGB form, and WebGL2 would convert the values.
    const other = source.format !== to.texture.format && source.format.replace('-srgb', '') === to.texture.format.replace('-srgb', '')
    const target = other ? twin(to.texture, source.format) : realOf(to.texture)
    for (let n = 0; n < layers; n++) blit([source, from.mipLevel ?? 0, a.z + n], [target, to.mipLevel ?? 0, b.z + n], a.x, a.y, b.x, b.y, width, height)
    changed(target)
  }
  function copyTextureToBuffer({ texture, mipLevel = 0, origin: o }, { buffer, offset = 0, bytesPerRow, rowsPerImage }, size) {
    const { x, y, z } = origin(o), { width, height, depthOrArrayLayers: layers } = extent(size), source = realOf(texture), [, format, type, texel, kind] = source.info
    if (kind === 'd' || kind === 'c') throw Error(`WebGL2 cannot read the texture format ${source.format}`)
    const step = bytesPerRow ?? width * texel, image = step * (rowsPerImage ?? height)
    gl.pixelStorei(gl.PACK_ROW_LENGTH, step / texel)
    for (let n = 0; n < layers; n++) {
      frame([[source, mipLevel, z + n]])
      const start = offset + n * image
      gl.readPixels(x, y, width, height, format, type, typed(type, buffer.data.subarray(start, start + step * (height - 1) + width * texel)))
    }
    gl.pixelStorei(gl.PACK_ROW_LENGTH, 0)
  }
  // The answers of the queries arrive later, and the buffer waits for them.
  function resolveQuerySet(set, first, count, buffer, offset) {
    const asked = set.asked.slice(first, first + count), out = new BigUint64Array(buffer.data.buffer, offset, count)
    set.asked.fill(undefined, first, first + count)
    buffer.waits = (async () => {
      for (let i = 0; i < count; i++) {
        if (!asked[i]) { out[i] = 0n; continue }
        while (!gl.isContextLost() && !gl.getQueryParameter(asked[i], gl.QUERY_RESULT_AVAILABLE)) await new Promise(done => setTimeout(done, 1))
        out[i] = BigInt(Number(gl.getQueryParameter(asked[i], gl.QUERY_RESULT)))
        gl.deleteQuery(asked[i])
      }
    })()
  }
  function copyBufferToBuffer(from, start, to, offset, size) {
    const copy = () => to.write(offset, from.data, start, size)
    if (from.waits) to.waits = from.waits.then(copy)
    else copy()
  }
  const encoder = {
    beginRenderPass: descriptor => new RenderPass(descriptor),
    // A compute pipeline has an error, so exec.js sends no dispatch.
    beginComputePass: () => ({ setPipeline() {}, setBindGroup() {}, end() {} }),
    copyBufferToBuffer, copyTextureToTexture, copyTextureToBuffer, resolveQuerySet,
    copyBufferToTexture: ({ buffer, ...layout }, to, size) => writeTexture(to, buffer.data, layout, size),
    finish() {}
  }

  let lose, gone = false
  const lost = new Promise(resolve => { lose = resolve })
  canvas.addEventListener('webglcontextlost', () => lose({ reason: 'unknown', message: 'The browser took the WebGL2 context' }))
  const resource = ({ binding, resource: r }) => [binding, r instanceof Buffer ? { buffer: r, offset: 0 } : r.buffer ? { offset: 0, ...r } : r]
  return {
    backend: 'WebGL2', features, limits, lost, canvasContext, getPreferredCanvasFormat: () => 'rgba8unorm',
    queue: {
      submit() { for (const context of contexts) context.present() },
      writeBuffer: (buffer, offset, bytes, from = 0, count = bytes.byteLength - from) => buffer.write(offset, bytes, from, count),
      writeTexture,
      copyExternalImageToTexture({ source }, { texture }) {
        edit((texture.handle, texture.target), texture.handle)
        gl.texSubImage2D(texture.target, 0, 0, 0, texture.info[1], texture.info[2], source)
        changed(texture)
      },
      onSubmittedWorkDone: async () => { gl.finish() }
    },
    createBuffer: descriptor => new Buffer(descriptor),
    createTexture: descriptor => new Texture(descriptor),
    createSampler: sampler,
    createBindGroupLayout: ({ entries }) => ({ entries }),
    createPipelineLayout: ({ bindGroupLayouts }) => ({ bindGroupLayouts }),
    createBindGroup({ entries }) {
      const group = []
      for (const entry of entries) { const [binding, value] = resource(entry); group[binding] = value }
      return group
    },
    // The translation waits for the pipeline, so a module of a compute shader makes no second error.
    createShaderModule({ code }) {
      let stages
      return { made(letter) { return (stages ??= translate(code))[letter] ?? (() => { throw Error(`The shader has no entry point for the stage ${letter}`) })() } }
    },
    createRenderPipelineAsync: renderPipeline,
    createComputePipelineAsync: async () => { throw Error(NO_COMPUTE) },
    createQuerySet: ({ count }) => ({ count, asked: Array(count), destroy() { for (const query of this.asked) if (query) gl.deleteQuery(query) } }),
    createCommandEncoder: () => encoder,
    // An error of WebGL2 is an exception here, so the scopes stay empty.
    pushErrorScope() {},
    popErrorScope: async () => null,
    destroy() {
      if (gone) return
      gone = true
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
}
