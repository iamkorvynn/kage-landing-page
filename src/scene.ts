import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

import { scrollState } from './state'

/* Deterministic RNG so the garden is identical on every load. */
function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry(1611)
const rr = (min: number, max: number) => min + rand() * (max - min)

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')!
  draw(g)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/* Warm shoji paper with a dark lattice, drawn in code. */
const shojiTexture = () =>
  canvasTexture(256, 256, (g) => {
    const grad = g.createRadialGradient(128, 150, 20, 128, 128, 230)
    grad.addColorStop(0, '#ffd9a0')
    grad.addColorStop(0.55, '#f2b96e')
    grad.addColorStop(1, '#c97e3e')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(120,60,20,${rand() * 0.08})`
      g.fillRect(rand() * 256, rand() * 256, 2, 2)
    }
    g.fillStyle = '#241407'
    for (let i = 0; i <= 4; i++) g.fillRect(i * 64 - 3, 0, 6, 256)
    for (let i = 0; i <= 6; i++) g.fillRect(0, i * 42.6 - 3, 256, 6)
  })

/* Dusty-rose blood moon with soft maria blotches. */
const moonTexture = () =>
  canvasTexture(512, 512, (g) => {
    const grad = g.createRadialGradient(215, 205, 40, 256, 256, 256)
    grad.addColorStop(0, '#e8a08d')
    grad.addColorStop(0.45, '#c65a52')
    grad.addColorStop(0.85, '#9c3d38')
    grad.addColorStop(1, '#7e2f2c')
    g.fillStyle = grad
    g.beginPath(); g.arc(256, 256, 254, 0, Math.PI * 2); g.fill()
    for (let i = 0; i < 46; i++) {
      const x = 256 + (rand() - 0.5) * 380
      const y = 256 + (rand() - 0.5) * 380
      const r = rr(14, 74)
      const blotch = g.createRadialGradient(x, y, 0, x, y, r)
      blotch.addColorStop(0, `rgba(90,32,30,${rr(0.08, 0.3)})`)
      blotch.addColorStop(1, 'rgba(90,32,30,0)')
      g.fillStyle = blotch
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
    }
    for (let i = 0; i < 26; i++) {
      const x = 256 + (rand() - 0.5) * 400
      const y = 256 + (rand() - 0.5) * 400
      const r = rr(8, 40)
      const hi = g.createRadialGradient(x, y, 0, x, y, r)
      hi.addColorStop(0, `rgba(255,205,180,${rr(0.05, 0.16)})`)
      hi.addColorStop(1, 'rgba(255,205,180,0)')
      g.fillStyle = hi
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
    }
  })

const glowTexture = () =>
  canvasTexture(256, 256, (g) => {
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grad.addColorStop(0, 'rgba(255,190,120,0.85)')
    grad.addColorStop(0.35, 'rgba(242,160,90,0.32)')
    grad.addColorStop(1, 'rgba(242,160,90,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
  })

const mistTexture = () =>
  canvasTexture(512, 256, (g) => {
    for (let i = 0; i < 42; i++) {
      const x = rand() * 512
      const y = 90 + (rand() - 0.5) * 110
      const r = rr(50, 150)
      const grad = g.createRadialGradient(x, y, 0, x, y, r)
      grad.addColorStop(0, `rgba(190,205,215,${rr(0.05, 0.13)})`)
      grad.addColorStop(1, 'rgba(190,205,215,0)')
      g.fillStyle = grad
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
    }
  })

const groundTexture = () => {
  const tex = canvasTexture(512, 512, (g) => {
    g.fillStyle = '#10160f'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 5200; i++) {
      const shades = ['#16200f', '#1c2b22', '#0b100c', '#22301d', '#2a2f22']
      g.fillStyle = shades[Math.floor(rand() * shades.length)]
      g.globalAlpha = rr(0.25, 0.8)
      g.fillRect(rand() * 512, rand() * 512, rr(1, 4), rr(1, 5))
    }
    g.globalAlpha = 1
  })
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(14, 14)
  return tex
}


/* Five-lobed maple leaf silhouette, used as an alpha map for falling leaves. */
const leafTexture = () =>
  canvasTexture(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128)
    g.fillStyle = '#ffffff'
    g.beginPath()
    const cx = 64, cy = 58
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 - Math.PI / 2
      const r = i % 2 === 0 ? 52 : 22
      const x = cx + Math.cos(angle) * r
      const y = cy + Math.sin(angle) * r
      if (i === 0) g.moveTo(x, y)
      else g.lineTo(x, y)
    }
    g.closePath()
    g.fill()
    g.fillRect(61, 92, 6, 30)
  })

const stoneTexture = () => {
  const tex = canvasTexture(256, 256, (g) => {
    g.fillStyle = '#3a3f42'
    g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = rand() > 0.5 ? '#4a5054' : '#2b3033'
      g.globalAlpha = rr(0.2, 0.7)
      g.fillRect(rand() * 256, rand() * 256, rr(1, 3), rr(1, 3))
    }
    g.globalAlpha = 1
  })
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

/* Sweeping temple roof: a parametric sheet, ridge along X, eaves that lift at the corners. */
function roofGeometry(width: number, depth: number, height: number) {
  const segX = 30
  const segZ = 16
  const positions: number[] = []
  const indices: number[] = []
  for (let iz = 0; iz <= segZ; iz++) {
    for (let ix = 0; ix <= segX; ix++) {
      const nx = (ix / segX) * 2 - 1
      const nz = (iz / segZ) * 2 - 1
      const slope = height * (1 - Math.pow(Math.abs(nz), 1.45))
      const cornerLift = height * 0.42 * Math.pow(Math.abs(nx), 5) * Math.pow(Math.abs(nz), 2.2)
      const ridgeLift = height * 0.16 * Math.pow(Math.abs(nx), 4) * (1 - Math.abs(nz))
      positions.push((nx * width) / 2, slope + cornerLift + ridgeLift, (nz * depth) / 2)
    }
  }
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix
      const b = a + 1
      const c = a + segX + 1
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

interface Keyframe {
  p: number
  pos: THREE.Vector3
  look: THREE.Vector3
  moon: number // 1 = full, lower = dimmed
  exposure: number
}

/* The camera film: wide hero, dolly to the torii, under its beams, low at the steps, recede. */
const KEYS: Keyframe[] = [
  { p: 0.0, pos: new THREE.Vector3(0, 3.6, 28), look: new THREE.Vector3(0, 4.6, -14), moon: 1, exposure: 1.12 },
  { p: 0.16, pos: new THREE.Vector3(-1.6, 3.2, 20), look: new THREE.Vector3(0.4, 4.4, -14), moon: 0.92, exposure: 1.08 },
  { p: 0.34, pos: new THREE.Vector3(0.8, 2.9, 13.5), look: new THREE.Vector3(0, 4.8, -15), moon: 0.62, exposure: 1.04 },
  { p: 0.52, pos: new THREE.Vector3(0, 2.1, 9.6), look: new THREE.Vector3(0, 6.2, -16), moon: 0.45, exposure: 1.02 },
  { p: 0.68, pos: new THREE.Vector3(0, 2.4, 1.5), look: new THREE.Vector3(0, 6.8, -16), moon: 0.55, exposure: 1.05 },
  { p: 0.84, pos: new THREE.Vector3(0, 1.55, 3.4), look: new THREE.Vector3(0, 6.9, -16), moon: 0.85, exposure: 1.08 },
  { p: 0.93, pos: new THREE.Vector3(0, 3.2, 10.5), look: new THREE.Vector3(0, 4.8, -14), moon: 0.62, exposure: 0.86 },
  { p: 1.0, pos: new THREE.Vector3(0, 4.4, 15), look: new THREE.Vector3(0, 4.2, -14), moon: 0.5, exposure: 0.68 },
]

function sampleKeys(p: number) {
  let i = 0
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++
  const a = KEYS[i]
  const b = KEYS[i + 1]
  const tRaw = THREE.MathUtils.clamp((p - a.p) / (b.p - a.p), 0, 1)
  const t = tRaw * tRaw * (3 - 2 * tRaw)
  return {
    pos: a.pos.clone().lerp(b.pos, t),
    look: a.look.clone().lerp(b.look, t),
    moon: THREE.MathUtils.lerp(a.moon, b.moon, t),
    exposure: THREE.MathUtils.lerp(a.exposure, b.exposure, t),
  }
}

export function initScene(canvas: HTMLCanvasElement): (() => void) | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    if (!renderer.getContext()) return null
  } catch {
    return null
  }

  const lowPower =
    window.innerWidth < 760 || (navigator.hardwareConcurrency ?? 8) <= 4
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.3 : 1.75))
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = !lowPower
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x0a1014, 0.0115)

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 320)
  camera.position.copy(KEYS[0].pos)

  /* ---------- sky dome ---------- */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(150, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { uMoonDir: { value: new THREE.Vector3(0.42, 0.34, -1).normalize() } },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vDir; uniform vec3 uMoonDir;
        void main(){
          float h = clamp(vDir.y, -0.25, 1.0);
          vec3 horizon = vec3(0.055, 0.075, 0.09);
          vec3 zenith  = vec3(0.032, 0.072, 0.095);
          vec3 col = mix(horizon, zenith, smoothstep(0.0, 0.65, h));
          float rose = pow(max(dot(normalize(vDir), uMoonDir), 0.0), 5.0);
          col += vec3(0.36, 0.13, 0.11) * rose * 0.34;
          col = mix(vec3(0.016,0.02,0.024), col, smoothstep(-0.25, 0.02, h));
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  )
  scene.add(sky)

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight(0x33455c, 0x0c100c, 0.85))
  const moonlight = new THREE.DirectionalLight(0xb9c8dd, 1.5)
  moonlight.position.set(26, 30, -34)
  moonlight.castShadow = !lowPower
  moonlight.shadow.mapSize.set(2048, 2048)
  moonlight.shadow.camera.left = -30
  moonlight.shadow.camera.right = 30
  moonlight.shadow.camera.top = 30
  moonlight.shadow.camera.bottom = -30
  moonlight.shadow.bias = -0.0004
  scene.add(moonlight)

  const fill = new THREE.DirectionalLight(0x8fa5bd, 0.42)
  fill.position.set(-6, 14, 42)
  scene.add(fill)

  const rim = new THREE.DirectionalLight(0xe0453a, 0.9)
  rim.position.set(14, 10, -40)
  scene.add(rim)

  const lanternLights: THREE.PointLight[] = []
  const addLanternLight = (x: number, y: number, z: number, intensity: number) => {
    const light = new THREE.PointLight(0xf29a4a, intensity, 17, 1.9)
    light.position.set(x, y, z)
    scene.add(light)
    lanternLights.push(light)
    return light
  }

  /* ---------- shared materials ---------- */
  const stoneTex = stoneTexture()
  const matStone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95 })
  const matDarkWood = new THREE.MeshStandardMaterial({ color: 0x1d130c, roughness: 0.92 })
  const matWall = new THREE.MeshStandardMaterial({ color: 0x2a211a, roughness: 0.95 })
  const matRoof = new THREE.MeshStandardMaterial({
    color: 0x11161d, roughness: 0.85, metalness: 0.08, side: THREE.DoubleSide,
  })
  const matVermilion = new THREE.MeshStandardMaterial({ color: 0xc2241a, roughness: 0.62, emissive: 0x3d0a06, emissiveIntensity: 0.85 })
  const matVermilionDeep = new THREE.MeshStandardMaterial({ color: 0x8c1a13, roughness: 0.7, emissive: 0x2a0705, emissiveIntensity: 0.8 })
  const shojiTex = shojiTexture()
  const matShoji = new THREE.MeshStandardMaterial({
    map: shojiTex, emissive: 0xffa54f, emissiveMap: shojiTex, emissiveIntensity: 1.35, roughness: 0.9,
  })
  const glowTex = glowTexture()
  const addGlow = (x: number, y: number, z: number, scale: number, opacity: number, color = 0xffbe78) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex, color, transparent: true, opacity,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }),
    )
    sprite.position.set(x, y, z)
    sprite.scale.setScalar(scale)
    scene.add(sprite)
    return sprite
  }

  const box = (
    w: number, h: number, d: number,
    mat: THREE.Material, x: number, y: number, z: number,
    parent: THREE.Object3D = scene,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = !lowPower
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  /* ---------- ground, path, steps ---------- */
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(95, 48),
    new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 1 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  for (let i = 0; i < 15; i++) {
    const z = 21 - i * 1.85
    if (z < -5.5) break
    const slab = box(rr(3.4, 4.1), 0.16, 1.5, matStone, rr(-0.14, 0.14), 0.08, z)
    slab.rotation.y = rr(-0.02, 0.02)
  }
  // stone steps up to the temple platform
  for (let i = 0; i < 5; i++) {
    box(7.5 - i * 0.3, 0.34, 1.1, matStone, 0, 0.17 + i * 0.34, -6.4 - i * 0.95)
  }
  box(23, 1.7, 13, matStone, 0, 0.85, -16) // platform

  /* ---------- temple hall, three tiers ---------- */
  const temple = new THREE.Group()
  temple.position.set(0, 1.7, -16)
  scene.add(temple)

  const tier = (width: number, depth: number, wallH: number, roofH: number, yBase: number, panels: number) => {
    const g = new THREE.Group()
    g.position.y = yBase
    temple.add(g)
    box(width, wallH, depth, matWall, 0, wallH / 2, 0, g)
    // glowing shoji front
    const panelW = (width - 1.6) / panels
    for (let i = 0; i < panels; i++) {
      const x = -((panels - 1) * panelW) / 2 + i * panelW
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(panelW - 0.34, wallH - 0.7), matShoji)
      panel.position.set(x, wallH / 2, depth / 2 + 0.03)
      g.add(panel)
      box(0.3, wallH, 0.3, matDarkWood, x - panelW / 2, wallH / 2, depth / 2 + 0.08, g)
    }
    box(0.3, wallH, 0.3, matDarkWood, width / 2 - 0.8, wallH / 2, depth / 2 + 0.08, g)
    box(width + 0.5, 0.42, depth + 0.5, matDarkWood, 0, wallH + 0.1, 0, g) // eave beam
    const roof = new THREE.Mesh(roofGeometry(width + 4.6, depth + 4.2, roofH), matRoof)
    roof.position.y = wallH + 0.28
    roof.castShadow = !lowPower
    g.add(roof)
    box(width * 0.52, 0.34, 0.55, matRoof, 0, wallH + roofH + 0.42, 0, g) // ridge
    return wallH + roofH
  }

  tier(17, 7.5, 3.6, 2.5, 0, 7)
  tier(12.5, 6, 2.9, 2.2, 4.7, 5)
  tier(7.6, 4.6, 2.2, 1.9, 8.6, 3)
  // finial
  const finial = new THREE.Mesh(
    new THREE.ConeGeometry(0.34, 1.5, 8),
    new THREE.MeshStandardMaterial({ color: 0xc9a24d, roughness: 0.35, metalness: 0.8 }),
  )
  finial.position.y = 13.6
  temple.add(finial)
  addGlow(0, 5.2, -11.2, 17, 0.16)
  addLanternLight(0, 4.4, -10.6, 38)

  /* ---------- vermilion torii, foreground ---------- */
  const torii = new THREE.Group()
  torii.position.set(0, 0, 6)
  scene.add(torii)
  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 8.1, 14), matVermilion)
    pillar.position.set(side * 3.15, 4.05, 0)
    pillar.rotation.z = -side * 0.022
    pillar.castShadow = !lowPower
    torii.add(pillar)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.5, 14), matVermilionDeep)
    collar.position.set(side * 3.15, 0.25, 0)
    torii.add(collar)
  }
  const kasagiGeo = new THREE.BoxGeometry(12.4, 0.62, 0.95, 28, 1, 1)
  const kasagiPos = kasagiGeo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < kasagiPos.count; i++) {
    const x = kasagiPos.getX(i)
    kasagiPos.setY(i, kasagiPos.getY(i) + 0.62 * Math.pow(Math.abs(x) / 6.2, 2.6))
  }
  kasagiGeo.computeVertexNormals()
  const kasagi = new THREE.Mesh(kasagiGeo, matVermilion)
  kasagi.position.y = 8.35
  kasagi.castShadow = !lowPower
  torii.add(kasagi)
  box(10.4, 0.5, 0.8, matVermilionDeep, 0, 7.72, 0, torii) // shimaki
  box(8.9, 0.46, 0.62, matVermilion, 0, 5.85, 0, torii) // nuki
  box(0.62, 1.5, 0.5, matDarkWood, 0, 6.8, 0, torii) // centre plaque post
  const plaque = box(0.86, 1.06, 0.14, new THREE.MeshStandardMaterial({ color: 0x140f0a, roughness: 0.6 }), 0, 6.85, 0.34, torii)
  plaque.castShadow = false

  /* ---------- stone lanterns ---------- */
  const lantern = (x: number, z: number, scale: number, withLight: boolean) => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.scale.setScalar(scale)
    scene.add(g)
    box(0.95, 0.3, 0.95, matStone, 0, 0.15, 0, g)
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 1.15, 10), matStone)
    post.position.y = 0.88
    post.castShadow = !lowPower
    g.add(post)
    box(0.85, 0.18, 0.85, matStone, 0, 1.55, 0, g)
    const firebox = box(
      0.62, 0.62, 0.62,
      new THREE.MeshStandardMaterial({
        color: 0xffc98a, emissive: 0xff9a3d, emissiveIntensity: 2.6, roughness: 0.8,
      }),
      0, 1.95, 0, g,
    )
    firebox.castShadow = false
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.1, 0.66, 0.1, matStone, sx * 0.31, 1.95, sz * 0.31, g)
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.55, 4), matStone)
    cap.position.y = 2.55
    cap.rotation.y = Math.PI / 4
    cap.castShadow = !lowPower
    g.add(cap)
    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), matStone)
    jewel.position.y = 2.95
    g.add(jewel)
    addGlow(x, 1.95 * scale, z, 3.4 * scale, 0.5)
    if (withLight) addLanternLight(x, 2.1 * scale, z, 20)
  }
  lantern(-4.7, 2.2, 1.15, true)
  lantern(4.7, 2.2, 1.15, true)
  lantern(-5.4, -4.6, 1, true)
  lantern(5.4, -4.6, 1, false)
  lantern(-4.9, 11.5, 0.9, false)
  lantern(4.9, 11.5, 0.9, false)

  /* ---------- trees, shrubs, grass ---------- */
  const matTrunk = new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 1 })
  const pineMats = [0x16241a, 0x1c2b22, 0x12201a].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }),
  )
  const mapleMats = [0x6e1a12, 0x7f2417, 0x5d150f, 0x8a3520].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }),
  )

  const pine = (x: number, z: number, s: number) => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.scale.setScalar(s)
    g.rotation.y = rand() * Math.PI * 2
    scene.add(g)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 3.6, 7), matTrunk)
    trunk.position.y = 1.8
    trunk.rotation.z = rr(-0.09, 0.09)
    trunk.castShadow = !lowPower
    g.add(trunk)
    for (let i = 0; i < 6; i++) {
      const blob = new THREE.Mesh(
        new THREE.IcosahedronGeometry(rr(1.1, 1.9), 1),
        pineMats[Math.floor(rand() * pineMats.length)],
      )
      const a = (i / 6) * Math.PI * 2 + rand()
      blob.position.set(Math.cos(a) * rr(0.4, 1.5), 3.4 + i * 0.62, Math.sin(a) * rr(0.4, 1.5))
      blob.scale.y = 0.52
      blob.castShadow = !lowPower
      g.add(blob)
    }
  }
  const maple = (x: number, z: number, s: number) => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.scale.setScalar(s)
    scene.add(g)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 2.8, 7), matTrunk)
    trunk.position.y = 1.4
    trunk.rotation.z = rr(-0.14, 0.14)
    trunk.castShadow = !lowPower
    g.add(trunk)
    for (let i = 0; i < 7; i++) {
      const blob = new THREE.Mesh(
        new THREE.IcosahedronGeometry(rr(0.85, 1.5), 1),
        mapleMats[Math.floor(rand() * mapleMats.length)],
      )
      const a = rand() * Math.PI * 2
      blob.position.set(Math.cos(a) * rr(0.2, 1.4), rr(2.9, 4.6), Math.sin(a) * rr(0.2, 1.4))
      blob.scale.y = 0.72
      blob.castShadow = !lowPower
      g.add(blob)
    }
  }

  pine(-15, 14, 1.5); pine(15.5, 13, 1.4); pine(-15, 2, 1.9); pine(15.5, 0, 1.8)
  pine(-13.5, -9, 1.6); pine(14, -10, 1.7); pine(-19, -18, 2.2); pine(19.5, -17, 2.1)
  pine(-9.5, -13.5, 1.25); pine(10, -14, 1.3); pine(-22, 8, 2.4); pine(23, 7, 2.3)
  maple(-8.6, 8.5, 1.15); maple(8.8, 7.5, 1.05); maple(-9.8, -3, 1.3); maple(10.2, -4.5, 1.2)
  maple(-12, -15, 1.4); maple(12.6, -15.5, 1.35); maple(7.4, 15.5, 0.9); maple(-7.6, 16.5, 0.85)

  // red shrubs
  for (let i = 0; i < 34; i++) {
    const side = rand() > 0.5 ? 1 : -1
    const shrub = new THREE.Mesh(
      new THREE.IcosahedronGeometry(rr(0.45, 1.05), 1),
      rand() > 0.42
        ? mapleMats[Math.floor(rand() * mapleMats.length)]
        : pineMats[Math.floor(rand() * pineMats.length)],
    )
    shrub.position.set(side * rr(3.6, 15), rr(0.25, 0.5), rr(-14, 19))
    shrub.scale.y = 0.66
    shrub.castShadow = !lowPower
    scene.add(shrub)
  }
  // grass tufts, instanced
  const tuftCount = lowPower ? 160 : 380
  const tufts = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.16, 0.75, 5),
    new THREE.MeshStandardMaterial({ color: 0x22351f, roughness: 1, flatShading: true }),
    tuftCount,
  )
  const dummy = new THREE.Object3D()
  for (let i = 0; i < tuftCount; i++) {
    const side = rand() > 0.5 ? 1 : -1
    dummy.position.set(side * rr(2.6, 20), 0.32, rr(-16, 22))
    dummy.rotation.set(rr(-0.16, 0.16), rand() * Math.PI, rr(-0.16, 0.16))
    dummy.scale.setScalar(rr(0.7, 1.7))
    dummy.updateMatrix()
    tufts.setMatrixAt(i, dummy.matrix)
  }
  scene.add(tufts)

  // scattered rocks
  for (let i = 0; i < 26; i++) {
    const side = rand() > 0.5 ? 1 : -1
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(rr(0.3, 1.1), 0), matStone)
    rock.position.set(side * rr(3.2, 17), rr(0.05, 0.3), rr(-15, 20))
    rock.scale.y = 0.6
    rock.rotation.set(rand() * 3, rand() * 3, rand() * 3)
    rock.castShadow = !lowPower
    scene.add(rock)
  }

  /* ---------- mountains ---------- */
  const matMountain = new THREE.MeshStandardMaterial({ color: 0x101a24, roughness: 1, flatShading: true })
  const matMountainFar = new THREE.MeshStandardMaterial({ color: 0x16202a, roughness: 1, flatShading: true })
  const mountain = (x: number, z: number, r: number, h: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat)
    m.position.set(x, h / 2 - 1.5, z)
    m.rotation.y = rand() * Math.PI
    scene.add(m)
  }
  mountain(-38, -52, 34, 30, matMountainFar)
  mountain(36, -56, 38, 34, matMountainFar)
  mountain(-6, -66, 44, 30, matMountainFar)
  mountain(-30, -38, 24, 20, matMountain)
  mountain(31, -40, 26, 22, matMountain)

  /* ---------- moon + halo ---------- */
  const moonMat = new THREE.MeshBasicMaterial({ map: moonTexture(), transparent: true, fog: false })
  const moon = new THREE.Mesh(new THREE.CircleGeometry(8.6, 48), moonMat)
  moon.position.set(21.5, 21.5, -64)
  scene.add(moon)
  const moonHalo = addGlow(21.5, 21.5, -65, 42, 0.34, 0xd97a68)
  moonHalo.material.fog = false

  /* ---------- stars ---------- */
  const starCount = lowPower ? 420 : 900
  const starPos = new Float32Array(starCount * 3)
  for (let i = 0; i < starCount; i++) {
    const theta = rand() * Math.PI * 2
    const phi = Math.acos(rr(0.12, 1))
    const r = 135
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    starPos[i * 3 + 1] = r * Math.cos(phi)
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
  }
  const starGeo = new THREE.BufferGeometry()
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: 0xcdd8e4, size: 0.85, sizeAttenuation: true, map: glowTex,
      transparent: true, opacity: 0.7, fog: false, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  scene.add(stars)

  /* ---------- drifting mist ---------- */
  const mistTex = mistTexture()
  const mists: THREE.Sprite[] = []
  for (let i = 0; i < (lowPower ? 5 : 9); i++) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: rr(0.16, 0.34), depthWrite: false }),
    )
    sprite.position.set(rr(-22, 22), rr(0.7, 3.4), rr(-20, 16))
    sprite.scale.set(rr(20, 36), rr(4.5, 8), 1)
    scene.add(sprite)
    mists.push(sprite)
  }

  /* ---------- falling maple leaves + petals ---------- */
  const leafCount = lowPower ? 130 : 260
  const leaves = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.24, 0.24),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.95, map: leafTexture(), alphaTest: 0.35 }),
    leafCount,
  )
  const leafData = Array.from({ length: leafCount }, () => ({
    x: rr(-17, 17), y: rr(0, 13), z: rr(-15, 20),
    fall: rr(0.35, 0.85), sway: rr(0.6, 1.6), phase: rand() * Math.PI * 2,
    spin: rr(0.8, 2.6),
  }))
  const leafColors = [new THREE.Color(0xc23a26), new THREE.Color(0xc97a84), new THREE.Color(0xa82c1a), new THREE.Color(0xd98a92)]
  for (let i = 0; i < leafCount; i++) {
    leaves.setColorAt(i, leafColors[Math.floor(rand() * leafColors.length)])
  }
  if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true
  scene.add(leaves)

  /* ---------- embers near the lanterns ---------- */
  const emberCount = lowPower ? 60 : 130
  const emberPos = new Float32Array(emberCount * 3)
  const emberSeed = new Float32Array(emberCount)
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = rr(-6.5, 6.5)
    emberPos[i * 3 + 1] = rr(0.3, 4.6)
    emberPos[i * 3 + 2] = rr(-7, 13)
    emberSeed[i] = rand() * Math.PI * 2
  }
  const emberGeo = new THREE.BufferGeometry()
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3))
  const embers = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({
      color: 0xffb066, size: 0.34, map: glowTex, transparent: true, opacity: 0.8,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  )
  scene.add(embers)

  /* ---------- post: gentle bloom so the lanterns breathe ---------- */
  let composer: EffectComposer | null = null
  if (!lowPower) {
    try {
      composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
      const bloom = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight), 0.5, 0.65, 0.82,
      )
      composer.addPass(bloom)
      composer.addPass(new OutputPass())
    } catch {
      composer = null
    }
  }

  /* ---------- loop ---------- */
  let raf = 0
  let running = true
  let smoothP = scrollState.progress
  let smoothPointerX = 0
  let smoothPointerY = 0
  const clock = new THREE.Clock()
  const moonFull = new THREE.Color(0xffffff)
  const moonDim = new THREE.Color(0x74504c)
  let frames = 0

  const onResize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    camera.aspect = w / h
    // widen on portrait so the torii and temple stay in frame
    camera.fov = camera.aspect < 0.8 ? 58 : camera.aspect < 1.2 ? 48 : 42
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    composer?.setSize(w, h)
  }
  onResize()
  window.addEventListener('resize', onResize)

  const onVisibility = () => {
    running = !document.hidden
    if (running) {
      clock.getDelta()
      raf = requestAnimationFrame(tick)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  function tick() {
    if (!running) return
    raf = requestAnimationFrame(tick)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime
    const reduced = scrollState.reduced
    const ambient = !reduced && !scrollState.paused

    const lerpK = reduced ? 1 : 1 - Math.pow(0.0018, dt) // frame-rate independent smoothing
    smoothP += (scrollState.progress - smoothP) * lerpK
    smoothPointerX += (scrollState.pointerX - smoothPointerX) * (reduced ? 1 : 1 - Math.pow(0.002, dt))
    smoothPointerY += (scrollState.pointerY - smoothPointerY) * (reduced ? 1 : 1 - Math.pow(0.002, dt))

    const shot = sampleKeys(THREE.MathUtils.clamp(smoothP, 0, 1))
    const parallax = ambient ? 1 : 0
    camera.position.set(
      shot.pos.x + smoothPointerX * 1.15 * parallax,
      shot.pos.y - smoothPointerY * 0.55 * parallax + (ambient ? Math.sin(t * 0.32) * 0.07 : 0),
      shot.pos.z,
    )
    camera.lookAt(
      shot.look.x + smoothPointerX * 0.7 * parallax,
      shot.look.y - smoothPointerY * 0.4 * parallax,
      shot.look.z,
    )
    renderer.toneMappingExposure = shot.exposure
    moonMat.color.copy(moonDim).lerp(moonFull, shot.moon)
    moonHalo.material.opacity = 0.34 * shot.moon
    moonlight.intensity = 0.7 + shot.moon * 0.85

    if (ambient) {
      // lantern flicker
      lanternLights.forEach((light, i) => {
        const base = i === 0 ? 38 : 20
        light.intensity = base * (1 + Math.sin(t * 9 + i * 2.7) * 0.05 + Math.sin(t * 23 + i * 5.1) * 0.04)
      })
      matShoji.emissiveIntensity = 1.35 + Math.sin(t * 1.7) * 0.05
      mists.forEach((sprite, i) => {
        sprite.position.x += Math.sin(t * 0.05 + i * 1.9) * dt * 0.55
        if (sprite.position.x > 30) sprite.position.x = -30
        if (sprite.position.x < -30) sprite.position.x = 30
      })
      // falling leaves
      for (let i = 0; i < leafCount; i++) {
        const leaf = leafData[i]
        leaf.y -= leaf.fall * dt
        if (leaf.y < 0.05) {
          leaf.y = rr(9, 14)
          leaf.x = rr(-17, 17)
          leaf.z = rr(-15, 20)
        }
        dummy.position.set(
          leaf.x + Math.sin(t * leaf.sway + leaf.phase) * 0.85,
          leaf.y,
          leaf.z + Math.cos(t * leaf.sway * 0.7 + leaf.phase) * 0.5,
        )
        dummy.rotation.set(t * leaf.spin + leaf.phase, t * leaf.spin * 0.8, leaf.phase)
        dummy.scale.setScalar(1)
        dummy.updateMatrix()
        leaves.setMatrixAt(i, dummy.matrix)
      }
      leaves.instanceMatrix.needsUpdate = true
      // embers drift upward
      const pos = emberGeo.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < emberCount; i++) {
        let y = pos.getY(i) + dt * 0.32
        if (y > 5) y = 0.3
        pos.setY(i, y)
        pos.setX(i, pos.getX(i) + Math.sin(t * 1.4 + emberSeed[i]) * dt * 0.16)
      }
      pos.needsUpdate = true
      stars.rotation.y = t * 0.004
    }

    if (composer) composer.render()
    else renderer.render(scene, camera)

    frames++
    if (frames === 3) {
      const w = window as unknown as Record<string, unknown>
      w.__ready = true
      w.__app = { renderer, scene, camera }
    }
  }
  raf = requestAnimationFrame(tick)

  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onVisibility)
    composer?.dispose()
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose()
        const mat = obj.material as THREE.Material | THREE.Material[]
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
        else mat.dispose()
      }
    })
    renderer.dispose()
  }
}
