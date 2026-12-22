import * as THREE from "three"

const CELLS = 16
const TEXELS = 8
const SIZE = CELLS * TEXELS

/** A repeating soft noise. The shaders read this instead of computing noise for every pixel, which phones and laptops can't afford. */
function createNoise(seed: number): (x: number, y: number) => number {
  let state = seed
  const grid = Float32Array.from({ length: CELLS * CELLS }, () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  })
  const at = (x: number, y: number) => grid[(((y % CELLS) + CELLS) % CELLS) * CELLS + (((x % CELLS) + CELLS) % CELLS)]
  const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  return (x, y) => {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    const fx = ease(x - ix)
    const fy = ease(y - iy)
    const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * fx
    const bottom = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * fx
    return top + (bottom - top) * fy
  }
}

/** rgb: three independent noises (the metal's wobble). For the floor, `slope` holds the x and y slope of a height map. */
export function createNoiseTextures(): { wobble: THREE.DataTexture; slope: THREE.DataTexture } {
  const channels = [createNoise(11), createNoise(47), createNoise(101)]
  const height = createNoise(211)
  const wobble = new Uint8Array(SIZE * SIZE * 4)
  const slope = new Uint8Array(SIZE * SIZE * 4)
  const STEP = 0.05
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    const x = (i % SIZE) / TEXELS
    const y = Math.floor(i / SIZE) / TEXELS
    channels.forEach((noise, c) => (wobble[i * 4 + c] = noise(x, y) * 255))
    const here = height(x, y)
    slope[i * 4] = 127.5 + ((height(x + STEP, y) - here) / STEP) * 60
    slope[i * 4 + 1] = 127.5 + ((height(x, y + STEP) - here) / STEP) * 60
    wobble[i * 4 + 3] = 255
    slope[i * 4 + 3] = 255
  }
  const toTexture = (data: Uint8Array<ArrayBuffer>) => {
    const texture = new THREE.DataTexture(data, SIZE, SIZE)
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.magFilter = THREE.LinearFilter
    texture.minFilter = THREE.LinearFilter
    texture.needsUpdate = true
    return texture
  }
  return { wobble: toTexture(wobble), slope: toTexture(slope) }
}
