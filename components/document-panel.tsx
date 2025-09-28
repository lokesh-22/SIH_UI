"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, ImageIcon, Mic, Upload, X, CheckCircle, AlertCircle, Clock, FolderOpen, Trash2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface UploadedFile {
  id: string
  name: string
  type: "pdf" | "image" | "audio"
  size: string
  sizeBytes: number
  status: "processing" | "upserted" | "failed"
  progress: number
  uploadedAt: Date
}

export function DocumentPanel() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [dragActive, setDragActive] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    handleFiles(droppedFiles)
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      handleFiles(selectedFiles)
    }
  }

  const handleFiles = (fileList: File[]) => {
    const newFiles: UploadedFile[] = fileList.map((file, index) => ({
      id: `${Date.now()}-${index}`,
      name: file.name,
      type: getFileType(file.type),
      size: formatFileSize(file.size),
      sizeBytes: file.size,
      status: "processing",
      progress: 0,
      uploadedAt: new Date(),
    }))

    setFiles((prev) => [...prev, ...newFiles])

    // Simulate processing with progress
    newFiles.forEach((file, index) => {
      const progressInterval = setInterval(() => {
        setFiles((prev) =>
          prev.map((f) => {
            if (f.id === file.id && f.status === "processing") {
              const newProgress = Math.min(f.progress + Math.random() * 15, 95)
              return { ...f, progress: newProgress }
            }
            return f
          }),
        )
      }, 200)

      setTimeout(
        () => {
          clearInterval(progressInterval)
          setFiles((prev) =>
            prev.map((f) =>
              f.id === file.id
                ? {
                    ...f,
                    status: Math.random() > 0.15 ? "upserted" : "failed",
                    progress: 100,
                  }
                : f,
            ),
          )
        },
        2000 + index * 300,
      )
    })
  }

  const getFileType = (mimeType: string): "pdf" | "image" | "audio" => {
    if (mimeType.includes("pdf")) return "pdf"
    if (mimeType.includes("image")) return "image"
    if (mimeType.includes("audio")) return "audio"
    return "pdf" // default
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileIcon = (type: string) => {
    switch (type) {
      case "pdf":
        return <FileText className="h-5 w-5 text-red-500" />
      case "image":
        return <ImageIcon className="h-5 w-5 text-blue-500" />
      case "audio":
        return <Mic className="h-5 w-5 text-green-500" />
      default:
        return <FileText className="h-5 w-5" />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "processing":
        return <Clock className="h-4 w-4 animate-spin text-yellow-500" />
      case "upserted":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const clearAllFiles = () => {
    setFiles([])
  }

  const retryFailedFiles = () => {
    setFiles((prev) => prev.map((f) => (f.status === "failed" ? { ...f, status: "processing", progress: 0 } : f)))
  }

  const getFilteredFiles = () => {
    switch (activeTab) {
      case "pdf":
        return files.filter((f) => f.type === "pdf")
      case "image":
        return files.filter((f) => f.type === "image")
      case "audio":
        return files.filter((f) => f.type === "audio")
      default:
        return files
    }
  }

  const stats = {
    total: files.length,
    processed: files.filter((f) => f.status === "upserted").length,
    processing: files.filter((f) => f.status === "processing").length,
    failed: files.filter((f) => f.status === "failed").length,
    totalSize: files.reduce((acc, f) => acc + f.sizeBytes, 0),
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Document Library
            {files.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {files.length}
              </Badge>
            )}
          </CardTitle>
          {files.length > 0 && (
            <div className="flex gap-2">
              {stats.failed > 0 && (
                <Button variant="outline" size="sm" onClick={retryFailedFiles}>
                  Retry Failed
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={clearAllFiles}>
                <Trash2 className="h-4 w-4 mr-1" />
                Clear All
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4">
        {/* Drop Zone */}
        <motion.div
          className={`
            border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200
            ${
              dragActive
                ? "border-primary bg-primary/5 scale-105"
                : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/20"
            }
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <motion.div
            animate={{
              y: dragActive ? -5 : 0,
              scale: dragActive ? 1.1 : 1,
            }}
            transition={{ duration: 0.2 }}
          >
            <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          </motion.div>
          <p className="text-base font-medium mb-1">Drop files here or click to browse</p>
          <p className="text-sm text-muted-foreground mb-4">Supports PDF, Images (PNG, JPG, WebP), and Audio files</p>
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="relative">
            <FolderOpen className="h-4 w-4 mr-2" />
            Browse Files
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg,.webp,.mp3,.wav,.m4a"
            onChange={handleFileInput}
            className="hidden"
          />
        </motion.div>

        {/* File Tabs */}
        {files.length > 0 && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({files.length})</TabsTrigger>
              <TabsTrigger value="pdf">PDF ({files.filter((f) => f.type === "pdf").length})</TabsTrigger>
              <TabsTrigger value="image">Images ({files.filter((f) => f.type === "image").length})</TabsTrigger>
              <TabsTrigger value="audio">Audio ({files.filter((f) => f.type === "audio").length})</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="flex-1 mt-4">
              <div className="space-y-2 h-full overflow-y-auto pr-2">
                <AnimatePresence>
                  {getFilteredFiles().map((file) => (
                    <motion.div
                      key={file.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      className="bg-card border rounded-lg p-3 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">{getFileIcon(file.type)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium truncate pr-2">{file.name}</p>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              {getStatusIcon(file.status)}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeFile(file.id)}
                                className="h-6 w-6 p-0 hover:bg-destructive/10"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                            <span>{file.size}</span>
                            <span>{file.uploadedAt.toLocaleTimeString()}</span>
                          </div>
                          {file.status === "processing" && (
                            <div className="space-y-1">
                              <Progress value={file.progress} className="h-1" />
                              <p className="text-xs text-muted-foreground">
                                Processing... {Math.round(file.progress)}%
                              </p>
                            </div>
                          )}
                          {file.status === "failed" && (
                            <p className="text-xs text-red-500">Processing failed - click retry above</p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Stats */}
        {files.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-t pt-4 mt-auto">
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div className="text-center">
                <p className="text-lg font-bold text-green-500">{stats.processed}</p>
                <p className="text-xs text-muted-foreground">Processed</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-yellow-500">{stats.processing}</p>
                <p className="text-xs text-muted-foreground">Processing</p>
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Total: {formatFileSize(stats.totalSize)} • {stats.total} files
              </p>
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {files.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex items-center justify-center text-center py-8"
          >
            <div>
              <FolderOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-muted-foreground">No documents uploaded yet</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Start by uploading your first document</p>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  )
}
