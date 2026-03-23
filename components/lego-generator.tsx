'use client'

import { useState, useRef, useCallback, Suspense } from 'react'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { ZoneColors } from '@/components/minifig-viewer'

const MinifigViewer = dynamic(() => import('@/components/minifig-viewer'), { ssr: false })

// ─── Sample average color from a rectangular region of an image ───────────────
function sampleColors(img: HTMLImageElement): ZoneColors {
  const W = 60, H = 120
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img, 0, 0, W, H)
  const px = ctx.getImageData(0, 0, W, H).data

  const avg = (y1p: number, y2p: number, x1p = 0.2, x2p = 0.8): string => {
    const y1 = Math.floor(y1p * H), y2 = Math.max(y1 + 1, Math.floor(y2p * H))
    const x1 = Math.floor(x1p * W), x2 = Math.max(x1 + 1, Math.floor(x2p * W))
    let r = 0, g = 0, b = 0, n = 0
    for (let y = y1; y < y2; y++) {
      for (let x = x1; x < x2; x++) {
        const i = (y * W + x) * 4
        if (px[i + 3] < 64) continue
        r += px[i]; g += px[i + 1]; b += px[i + 2]; n++
      }
    }
    if (n === 0) return '#888888'
    const hex = (v: number) => Math.round(v / n).toString(16).padStart(2, '0')
    return `#${hex(r)}${hex(g)}${hex(b)}`
  }

  const face  = avg(0.15, 0.45, 0.25, 0.75)
  return {
    hair:  avg(0,    0.22),
    face,
    skin:  face,
    shirt: avg(0.42, 0.68),
    pants: avg(0.65, 0.88),
    shoes: avg(0.86, 1.0),
  }
}

// ─── Zone labels for the color swatch panel ───────────────────────────────────
const ZONE_LABELS: { key: keyof ZoneColors; label: string }[] = [
  { key: 'hair',  label: 'Hair'  },
  { key: 'face',  label: 'Face'  },
  { key: 'shirt', label: 'Shirt' },
  { key: 'pants', label: 'Pants' },
  { key: 'shoes', label: 'Shoes' },
]

// ─── Main component ────────────────────────────────────────────────────────────
export default function LegoGenerator() {
  const [imageUrl, setImageUrl]     = useState<string | null>(null)
  const [colors, setColors]         = useState<ZoneColors | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const loadImage = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    setImageUrl(URL.createObjectURL(file))
    setColors(null)
  }, [])

  const handleFile  = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (file) loadImage(file)
  }
  const handleDrop  = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false)
    const file = e.dataTransfer.files[0]; if (file) loadImage(file)
  }

  const generate = () => {
    if (!imageUrl) return
    setIsGenerating(true)
    const img = new Image()
    img.onload = () => {
      setColors(sampleColors(img))
      setIsGenerating(false)
    }
    img.src = imageUrl
  }

  const reset = () => {
    setImageUrl(null); setColors(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="text-center space-y-1">
          <h1 className="text-4xl font-bold tracking-tight">LEGO Figure Generator</h1>
          <p className="text-muted-foreground">
            Upload a photo — get a 3D LEGO minifigure with matching colors
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── LEFT PANEL ── */}
          <div className="lg:col-span-1 space-y-4">

            {/* Upload */}
            <Card>
              <CardHeader><CardTitle className="text-base">Upload Photo</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-primary bg-primary/5'
                      : 'border-muted-foreground/30 hover:border-primary/50'
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => inputRef.current?.click()}
                >
                  {imageUrl ? (
                    <img src={imageUrl} alt="Preview"
                      className="max-h-48 mx-auto rounded object-contain" />
                  ) : (
                    <div className="space-y-2">
                      <div className="text-5xl">🖼️</div>
                      <p className="text-sm text-muted-foreground">Drag & drop or click to upload</p>
                      <p className="text-xs text-muted-foreground">
                        Best with full-body or portrait photos
                      </p>
                    </div>
                  )}
                </div>
                <input ref={inputRef} type="file" accept="image/*"
                  className="hidden" onChange={handleFile} />
                {imageUrl && (
                  <Button variant="outline" size="sm" onClick={reset} className="w-full">
                    Clear
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Detected colors */}
            {colors && (
              <Card>
                <CardHeader><CardTitle className="text-base">Detected Colors</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {ZONE_LABELS.map(({ key, label }) => (
                    <div key={key} className="flex items-center gap-3">
                      <span
                        className="w-7 h-7 rounded border border-border shadow-sm flex-shrink-0"
                        style={{ background: colors[key] }}
                      />
                      <span className="text-sm text-muted-foreground">{label}</span>
                      <span className="text-xs font-mono ml-auto text-muted-foreground">
                        {colors[key]}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Generate */}
            <Button
              className="w-full" size="lg"
              disabled={!imageUrl || isGenerating}
              onClick={generate}
            >
              {isGenerating ? 'Building figure…' : 'Generate LEGO Figure'}
            </Button>

            {colors && (
              <p className="text-center text-xs text-muted-foreground">
                <Badge variant="outline">Drag to rotate · Scroll to zoom</Badge>
              </p>
            )}
          </div>

          {/* ── 3D VIEWER ── */}
          <div className="lg:col-span-2">
            <Card className="h-full min-h-[580px]">
              <CardContent className="p-0 h-full min-h-[580px] relative overflow-hidden rounded-lg">
                {colors ? (
                  <Suspense fallback={
                    <div className="flex items-center justify-center h-full min-h-[580px] text-muted-foreground">
                      Loading 3D viewer…
                    </div>
                  }>
                    <MinifigViewer colors={colors} />
                  </Suspense>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[580px] text-muted-foreground space-y-3">
                    <div className="text-7xl opacity-20">🧱</div>
                    <p className="text-sm">Your LEGO figure will appear here</p>
                    <p className="text-xs opacity-60">Upload a photo and click Generate</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  )
}
