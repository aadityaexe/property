"use client"

import { useState, useRef } from "react"
import { Upload, X, Loader2, ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

interface ImageUploadProps {
  value: string
  onChange: (url: string) => void
  folder?: string
  label?: string
  isAvatar?: boolean
  compact?: boolean
}

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

export function ImageUpload({ value, onChange, folder = "properties", label = "Property Image", isAvatar, compact }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function uploadFile(file: File) {
    setError("")
    setUploading(true)

    const formData = new FormData()
    formData.append("file", file)
    formData.append("folder", folder)

    try {
      const token = getToken()
      const res = await fetch("/api/v1/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })
      const json = await res.json()

      if (json.success) {
        onChange(json.url)
      } else {
        setError(json.message || "Upload failed")
      }
    } catch {
      setError("Upload failed. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) uploadFile(file)
    // Reset input so the same file can be re-selected
    e.target.value = ""
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }

  function handleRemove() {
    onChange("")
    setError("")
  }

  return (
    <div className="flex flex-col gap-2">
      {label && <Label>{label}</Label>}

      {value ? (
        /* ── Preview ── */
        <div className={`group relative overflow-hidden border border-border ${isAvatar ? "h-32 w-32 rounded-full" : "rounded-lg"}`}>
          <img
            src={value}
            alt="Uploaded property"
            className={`${isAvatar ? "h-32 w-32" : compact ? "h-32 w-full" : "h-40 w-full"} object-cover transition-opacity group-hover:opacity-80`}
          />
          <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              tooltip="Replace image"
              className={`gap-1 shadow-md ${compact ? "px-2 h-7 text-xs" : ""}`}
              onClick={() => inputRef.current?.click()}
            >
              <Upload className={compact ? "h-3 w-3" : "h-4 w-4"} /> {compact ? "" : "Replace"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              tooltip="Remove image"
              className={`gap-1 shadow-md ${compact ? "px-2 h-7 text-xs" : ""}`}
              onClick={handleRemove}
            >
              <X className={compact ? "h-3 w-3" : "h-4 w-4"} /> {compact ? "" : "Remove"}
            </Button>
          </div>
        </div>
      ) : (
        /* ── Drop Zone ── */
        <div
          className={`
            flex flex-col items-center justify-center gap-2 border-2 border-dashed transition-colors cursor-pointer text-center
            ${isAvatar ? "h-32 w-32 rounded-full p-2" : "rounded-lg w-full"}
            ${compact && !isAvatar ? "h-32 p-3" : !isAvatar ? "h-40 p-6" : ""}
            ${dragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"}
            ${uploading ? "pointer-events-none opacity-60" : ""}
          `}
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          {uploading ? (
            <>
              <Loader2 className={`${compact ? "h-5 w-5" : "h-8 w-8"} animate-spin text-primary`} />
              {!compact && <p className="text-sm text-muted-foreground">Uploading...</p>}
            </>
          ) : (
            <>
              <ImageIcon className={`${isAvatar || compact ? "h-6 w-6" : "h-8 w-8"} text-muted-foreground/50`} />
              <p className={`text-muted-foreground ${isAvatar || compact ? "text-xs" : "text-sm"}`}>
                <span className="font-medium text-primary">{isAvatar || compact ? "Upload" : "Click to upload"}</span> {isAvatar || compact ? "" : "or drag and drop"}
              </p>
              {!(isAvatar || compact) && <p className="text-xs text-muted-foreground/70">JPEG, PNG, WebP up to 10MB</p>}
            </>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={handleFileSelect}
      />
    </div>
  )
}
