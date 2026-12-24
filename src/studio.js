import {
  WebGLRenderer,
  Scene,
  Group,
  OrthographicCamera,
  Vector3,
  Color,
  Mesh,
  MeshStandardMaterial,
  MeshBasicMaterial,
  HemisphereLight,
  DirectionalLight,
  SphereGeometry,
  CylinderGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  CatmullRomCurve3,
  TubeGeometry,
  PlaneGeometry,
  CanvasTexture,
  DoubleSide,
  MathUtils,
  PCFShadowMap,
} from 'three'

// Cross sections are drawn from the top of the carving down, facing positive Z.
// Vary vertex tone under the jaw and around the feet for soft contact shadows.
function portrait() {
  const bust = new Group()
  const clay = new MeshStandardMaterial({
    color: 0xfff8ec,
    roughness: 0.58,
    flatShading: true,
    vertexColors: true,
    side: DoubleSide,
  })
  const brass = new MeshStandardMaterial({
    color: 0xd9a55e,
    metalness: 0.61,
    roughness: 0.33,
    side: DoubleSide,
  })
  const obsidian = new MeshStandardMaterial({ color: 0x372219, roughness: 0.24 })
  const stone = new MeshStandardMaterial({ color: 0xb69b77, roughness: 0.8, flatShading: true })
  const dark = new MeshStandardMaterial({ color: 0x523d2e, roughness: 0.65 })
  function put(geometry, material, x = 0, y = 0, z = 0) {
    const piece = new Mesh(geometry, material)
    piece.position.set(x, y, z)
    piece.castShadow = piece.receiveShadow = true
    bust.add(piece)
    return piece
  }
  function skin(rows, sides, point, mat) {
    const pos = [],
      tints = [],
      indices = []
    rows.forEach((row, i) => {
      for (let j = 0; j < sides; j++) {
        const a = (Math.PI * 2 * j) / sides
        const [x, y, z, tone = 1] = point(row, Math.sin(a), Math.cos(a), i)
        pos.push(x, y, z)
        tints.push(tone, tone, tone)
        if (i) {
          const k = (i - 1) * sides + j,
            n = (i - 1) * sides + ((j + 1) % sides)
          indices.push(k, k + sides, n, n, k + sides, n + sides)
        }
      }
    })
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new Float32BufferAttribute(tints, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    return put(g, mat)
  }
  function carve(rows, n = 12) {
    return skin(rows, n, ([y, z, w, d, tone], s, c) => [w * s, y, z + c * d, tone], clay)
  }
  // neck and shoulder line
  carve(
    [
      [0.62, -0.09, 0.27, 0.25, 0.72],
      [0.25, -0.16, 0.41, 0.42, 0.65],
      [-0.08, -0.24, 0.39, 0.45, 0.6],
      [-0.59, -0.34, 0.4, 0.52, 0.86],
      [-1.02, -0.27, 0.55, 0.63],
      [-1.37, -0.14, 0.86, 0.75],
      [-1.57, -0.1, 0.96, 0.78],
      [-1.67, -0.1, 0.89, 0.73, 0.85],
      [-1.68, -0.1, 0, 0, 0.4],
    ],
    16,
  )
  // poll, brow, cheek bones and tapering muzzle
  carve(
    [
      [1.01, 0, 0, 0],
      [0.96, -0.02, 0.29, 0.26],
      [0.81, 0.02, 0.43, 0.45],
      [0.56, 0.09, 0.51, 0.56],
      [0.42, 0.15, 0.49, 0.575, 0.92],
      [0.23, 0.18, 0.47, 0.645],
      [0.04, 0.34, 0.39, 0.61],
      [-0.18, 0.59, 0.274, 0.51],
      [-0.34, 0.802, 0.247, 0.371],
      [-0.46, 0.92, 0.249, 0.253],
      [-0.56, 0.91, 0.204, 0.175, 0.84],
      [-0.61, 0.87, 0, 0, 0.7],
    ],
    16,
  )
  // sculpted tuft under the jaw
  carve(
    [
      [-0.39, 0.85, 0.16, 0.15, 0.6],
      [-0.56, 0.82, 0.16, 0.205, 0.74],
      [-0.81, 0.77, 0.13, 0.159],
      [-1.04, 0.74, 0.075, 0.105],
      [-1.24, 0.82, 0, 0],
    ],
    9,
  )
  function sphere(mat, x, y, z, w, h, d) {
    const mesh = put(new SphereGeometry(1, 24, 16), mat, x, y, z)
    mesh.scale.set(w, h, d)
    return mesh
  }
  function line(mat, points, r) {
    put(
      new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 18, r, 6, false),
      mat,
    )
  }
  for (const sign of [-1, 1]) {
    const f = sign
    // flared leaf-shaped ears with a recessed inner plane
    skin(
      [
        [0.37, 0.57, -0.09, 0.09, 0.12],
        [0.67, 0.6, -0.13, 0.185, 0.145],
        [0.91, 0.73, -0.21, 0.17, 0.12],
        [1.14, 0.84, -0.32, 0.1, 0.07],
        [1.35, 0.96, -0.43, 0, 0],
      ],
      10,
      ([x, y, z, h, d], s, c) => [
        x * f,
        y + s * h,
        z + d * (c > 0 ? c * (0.05 + Math.abs(s) * 1.6) : c),
        c > 0 ? 0.69 + 0.3 * Math.abs(s) : 1,
      ],
      clay,
    )
    // Tapered ridged horns swept away from the face
    const spine = new CatmullRomCurve3(
      [
        [0.25, 0.78, -0.05],
        [0.33, 1.22, -0.23],
        [0.5, 1.59, -0.6],
        [0.76, 1.86, -1.06],
        [1.08, 1.95, -1.58],
      ].map(([x, y, z]) => new Vector3(x * f, y, z)),
    )
    const frames = spine.computeFrenetFrames(120, false)
    skin(
      Array.from({ length: 121 }, (_, i) => i / 120),
      24,
      (t, s, c, i) => {
        const r = 0.186 * (1 - t) ** 0.74 * (1 + 0.049 * Math.sin(40 * Math.PI * t))
        return spine
          .getPointAt(t)
          .addScaledVector(frames.normals[i], s * r)
          .addScaledVector(frames.binormals[i], c * r * 0.88)
          .toArray()
      },
      brass,
    )
    const eye = sphere(obsidian, f * 0.399, 0.421, 0.45, 0.053, 0.041, 0.086)
    eye.rotation.set(-0.18, f * 0.47, 0)
    line(
      brass,
      [
        [f * 0.467, 0.455, 0.337],
        [f * 0.433, 0.491, 0.45],
        [f * 0.356, 0.466, 0.558],
      ],
      0.016,
    )
    const nostril = sphere(dark, f * 0.129, -0.356, 1.117, 0.04, 0.021, 0.028)
    nostril.rotation.y = 0.62 * f
    line(
      stone,
      [
        [0, -0.478, 1.169],
        [f * 0.139, -0.478, 1.127],
        [f * 0.209, -0.474, 1.048],
        [f * 0.247, -0.436, 0.94],
      ],
      0.009,
    )
  }
  // pedestal
  for (const [top, bottom, h, y, mat] of [
    [1.03, 1.045, 0.055, -1.69, brass],
    [1.04, 1.09, 0.17, -1.8, stone],
    [1.09, 1.1, 0.03, -1.9, brass],
  ]) {
    put(new CylinderGeometry(top, bottom, h, 56), mat, 0, y, -0.09)
  }
  return bust
}

export function mount(container, ready) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new OrthographicCamera(-3, 3, 3, -3, 0.1, 30)
  camera.position.set(0, 1.48, 10)
  camera.lookAt(0, 0, 0)
  const goat = portrait()
  scene.add(goat, new HemisphereLight(0xfff9f0, 0xcca47f, 1.48))
  const key = new DirectionalLight(0xffedd7, 2.4)
  key.position.set(4, 6, 3)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { top: 3, left: -3, right: 3, bottom: -3, near: 0.1, far: 16 })
  key.shadow.normalBias = 0.018
  key.shadow.bias = -0.0002
  const rim = new DirectionalLight(0xffedcd, 3.8)
  rim.position.set(-4, 3, -3)
  const fill = new DirectionalLight(new Color(0xfffaff), 0.78)
  fill.position.set(-4, 0, 3)
  scene.add(key, rim, fill)
  const pad = document.createElement('canvas')
  pad.width = pad.height = 256
  const ctx = pad.getContext('2d')
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, '#4e2f17be')
  grad.addColorStop(0.48, '#5e3a1c88')
  grad.addColorStop(0.61, '#78503240')
  grad.addColorStop(1, '#80574000')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const shadow = new Mesh(
    new PlaneGeometry(4.3, 4),
    new MeshBasicMaterial({ map: new CanvasTexture(pad), transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI * 0.5
  shadow.position.set(-0.12, -1.918, -0.13)
  scene.add(shadow)
  container.append(canvas)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let target = 0.9,
    angle = reduced.matches ? target : -0.55,
    drag = null,
    visible = false,
    raf = 0,
    previous = 0,
    lost = false,
    painted = false
  function queue() {
    if (!raf && visible && !document.hidden && !lost) raf = requestAnimationFrame(frame)
  }
  function frame(now) {
    raf = 0
    const dt = Math.min(0.05, (now - previous) / 1000)
    previous = now
    angle = reduced.matches ? target : MathUtils.damp(angle, target, drag ? 22 : 5, dt)
    goat.rotation.y = angle
    renderer.render(scene, camera)
    if (!painted) {
      painted = true
      ready(true)
    }
    if (Math.abs(angle - target) > 0.0005) queue()
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    const half = Math.max(2.42, (2.16 * h) / w)
    Object.assign(camera, { top: half, bottom: -half, left: (-half * w) / h, right: (half * w) / h })
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio))
    renderer.setSize(w, h, false)
    queue()
  }
  const sizes = new ResizeObserver(resize)
  sizes.observe(container)
  const viewport = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    queue()
  })
  viewport.observe(container)
  const ac = new AbortController()
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: ac.signal })
  on(canvas, 'pointerdown', (e) => {
    if (!e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, angle }
  })
  on(canvas, 'pointermove', (e) => {
    if (drag && e.isPrimary) {
      target = drag.angle + ((e.clientX - drag.x) * 6) / container.clientWidth
      queue()
    }
  })
  on(canvas, 'lostpointercapture', () => {
    drag = null
  })
  on(canvas, 'webglcontextlost', (e) => {
    e.preventDefault()
    lost = true
    painted = false
    canvas.hidden = true
    ready(false)
  })
  on(canvas, 'webglcontextrestored', () => {
    lost = false
    canvas.hidden = false
    queue()
  })
  on(document, 'visibilitychange', queue)
  on(reduced, 'change', queue)
  resize()
  return {
    rotate(direction) {
      target += (direction * Math.PI) / 3
      queue()
    },
    dispose() {
      ac.abort()
      cancelAnimationFrame(raf)
      sizes.disconnect()
      viewport.disconnect()
      scene.traverse((obj) => {
        obj.geometry?.dispose()
        obj.material?.map?.dispose()
        obj.material?.dispose()
      })
      key.shadow.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
