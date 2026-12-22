"use client"

import { useEffect, useRef, useState } from "react"

const FADE_SECONDS = 1.8
const VOLUME = 0.32
/** Soft chords, in hertz. Brighter by day, lower at night. */
const CHORDS = { day: [146.83, 220, 277.18, 369.99], night: [98, 146.83, 220, 261.63] } as const

type Ambience = { setTone: (tone: "day" | "night") => void; fade: (volume: number) => void; close: () => void }

/** Waves and a quiet chord, made in the browser. Nothing is downloaded. */
function createAmbience(): Ambience {
  const audio = new AudioContext()
  const master = audio.createGain()
  master.gain.value = 0
  master.connect(audio.destination)

  const noise = audio.createBuffer(1, audio.sampleRate * 6, audio.sampleRate)
  const samples = noise.getChannelData(0)
  let previous = 0
  for (let i = 0; i < samples.length; i += 1) {
    previous = (previous + 0.02 * (Math.random() * 2 - 1)) / 1.02
    samples[i] = previous * 3.2
  }
  ;[0.071, 0.113].forEach((rate, index) => {
    const source = audio.createBufferSource()
    source.buffer = noise
    source.loop = true
    source.playbackRate.value = 0.9 + index * 0.25
    const filter = audio.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.value = 520 + index * 380
    const swell = audio.createGain()
    swell.gain.value = 0.34
    const slow = audio.createOscillator()
    slow.frequency.value = rate
    const depth = audio.createGain()
    depth.gain.value = 0.24
    slow.connect(depth).connect(swell.gain)
    source.connect(filter).connect(swell).connect(master)
    source.start()
    slow.start()
  })

  const pad = audio.createBiquadFilter()
  pad.type = "lowpass"
  pad.frequency.value = 640
  pad.connect(master)
  const voices = CHORDS.night.map((frequency, index) => {
    const voice = audio.createOscillator()
    voice.type = "triangle"
    voice.frequency.value = frequency
    voice.detune.value = index * 4 - 6
    const level = audio.createGain()
    level.gain.value = 0.05
    const breath = audio.createOscillator()
    breath.frequency.value = 0.05 + index * 0.023
    const depth = audio.createGain()
    depth.gain.value = 0.035
    breath.connect(depth).connect(level.gain)
    voice.connect(level).connect(pad)
    voice.start()
    breath.start()
    return voice
  })

  return {
    setTone: (tone) => voices.forEach((voice, i) => voice.frequency.setTargetAtTime(CHORDS[tone][i], audio.currentTime, 1.4)),
    fade: (volume) => {
      void audio.resume()
      master.gain.setTargetAtTime(volume, audio.currentTime, FADE_SECONDS / 3)
    },
    close: () => void audio.close(),
  }
}

export function Sound() {
  const [isOn, setIsOn] = useState(false)
  const ambienceRef = useRef<Ambience | null>(null)

  useEffect(() => {
    const root = document.documentElement
    const follow = () => ambienceRef.current?.setTone(root.dataset.tone === "day" ? "day" : "night")
    const observer = new MutationObserver(follow)
    observer.observe(root, { attributeFilter: ["data-tone"] })
    const onHide = () => {
      if (document.hidden) ambienceRef.current?.fade(0)
    }
    document.addEventListener("visibilitychange", onHide)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", onHide)
      ambienceRef.current?.close()
      ambienceRef.current = null
    }
  }, [])

  function toggle() {
    ambienceRef.current ??= createAmbience()
    ambienceRef.current.setTone(document.documentElement.dataset.tone === "day" ? "day" : "night")
    ambienceRef.current.fade(isOn ? 0 : VOLUME)
    setIsOn(!isOn)
  }

  return (
    <button type="button" className="sound" aria-pressed={isOn} onClick={toggle}>
      <span aria-hidden>
        <i /> <i /> <i /> <i />
      </span>
      Sound
    </button>
  )
}
