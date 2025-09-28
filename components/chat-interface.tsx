"use client"

import type React from "react"
import { MultimodalInput } from "@/components/multimodal-input"
import { DragDropOverlay } from "@/components/drag-drop-overlay"
import { useDragDrop } from "@/hooks/use-drag-drop"
import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MessageCircle, Send, Mic, ImageIcon, Paperclip, Copy, RefreshCw, Bot, User } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface MessageAttachment {
  type: "image" | "audio" | "document"
  url: string
  name: string
  size?: string
}

interface Message {
  id: string
  type: "user" | "ai"
  content: string
  timestamp: Date
  attachments?: MessageAttachment[]
  isTyping?: boolean
  sources?: string[]
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      type: "ai",
      content:
        "Hello! I'm your RAG assistant. I can help you find information from your uploaded documents. You can ask questions using text, voice, or images. Try uploading some documents first, then ask me anything about them!",
      timestamp: new Date(),
      sources: [],
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [showMultimodalInput, setShowMultimodalInput] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    isDragActive: isChatDragActive,
    isDragReject: isChatDragReject,
    dragProps: chatDragProps,
  } = useDragDrop({
    onDrop: (files) => {
      files.forEach((file) => {
        if (file.type.startsWith("image/")) {
          const userMessage: Message = {
            id: Date.now().toString() + Math.random(),
            type: "user",
            content: `I've dropped an image: ${file.name}. Can you analyze it?`,
            timestamp: new Date(),
            attachments: [
              {
                type: "image",
                url: URL.createObjectURL(file),
                name: file.name,
                size: formatFileSize(file.size),
              },
            ],
          }
          setMessages((prev) => [...prev, userMessage])
        } else if (file.type.startsWith("audio/")) {
          const userMessage: Message = {
            id: Date.now().toString() + Math.random(),
            type: "user",
            content: `I've dropped an audio file: ${file.name}. Please transcribe and analyze it.`,
            timestamp: new Date(),
            attachments: [
              {
                type: "audio",
                url: URL.createObjectURL(file),
                name: file.name,
                size: formatFileSize(file.size),
              },
            ],
          }
          setMessages((prev) => [...prev, userMessage])
        } else {
          const userMessage: Message = {
            id: Date.now().toString() + Math.random(),
            type: "user",
            content: `I've dropped a document: ${file.name}. Please analyze it with my other documents.`,
            timestamp: new Date(),
            attachments: [
              {
                type: "document",
                url: URL.createObjectURL(file),
                name: file.name,
                size: formatFileSize(file.size),
              },
            ],
          }
          setMessages((prev) => [...prev, userMessage])
        }
      })
    },
    accept: ["image/*", "audio/*", ".pdf", ".txt", ".doc", ".docx"],
    multiple: true,
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")
    setIsTyping(true)

    // Simulate AI typing and response
    setTimeout(
      () => {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: generateAIResponse(inputValue),
          timestamp: new Date(),
          sources: ["document-1.pdf", "research-notes.pdf"],
        }
        setMessages((prev) => [...prev, aiMessage])
        setIsTyping(false)
      },
      1500 + Math.random() * 1000,
    )
  }

  const generateAIResponse = (query: string): string => {
    const responses = [
      `Based on your uploaded documents, I found relevant information about "${query}". The documents indicate several key points that directly address your question. Let me break this down for you with specific references from your materials.`,
      `I've searched through your document library and found multiple references to "${query}". Here's what I discovered from the uploaded files, along with the specific sources where this information appears.`,
      `Great question about "${query}"! I've analyzed your uploaded documents and can provide you with comprehensive information. The sources show interesting patterns and insights that I'll summarize for you.`,
      `I found several relevant passages in your documents related to "${query}". Let me synthesize the information from multiple sources to give you a complete answer based on your uploaded materials.`,
    ]
    return responses[Math.floor(Math.random() * responses.length)]
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const toggleRecording = () => {
    setIsRecording(!isRecording)
    // Here you would implement actual voice recording
    if (!isRecording) {
      setTimeout(() => {
        setIsRecording(false)
        // Simulate voice-to-text result
        setInputValue("What are the main findings in the research documents?")
      }, 3000)
    }
  }

  const handleImageUpload = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Simulate adding image to message
      const userMessage: Message = {
        id: Date.now().toString(),
        type: "user",
        content: `I've attached a document: ${file.name}. Please analyze it with my other documents.`,
        timestamp: new Date(),
        attachments: [
          {
            type: "document",
            url: URL.createObjectURL(file),
            name: file.name,
            size: formatFileSize(file.size),
          },
        ],
      }
      setMessages((prev) => [...prev, userMessage])
    }
  }

  const handleAudioRecorded = (audio: any) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: "I've recorded an audio message. Please transcribe and analyze it in context of my documents.",
      timestamp: new Date(),
      attachments: [
        {
          type: "audio",
          url: audio.url,
          name: `Recording ${formatTime(new Date())}`,
          size: `${audio.duration}s`,
        },
      ],
    }
    setMessages((prev) => [...prev, userMessage])
    setShowMultimodalInput(false)
  }

  const handleImageAttached = (image: any) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: "I've attached an image. Can you analyze it in context of my uploaded documents?",
      timestamp: new Date(),
      attachments: [
        {
          type: "image",
          url: image.url,
          name: image.file.name,
          size: formatFileSize(image.file.size),
        },
      ],
    }
    setMessages((prev) => [...prev, userMessage])
  }

  const handleFileAttached = (file: File) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: `I've attached a document: ${file.name}. Please analyze it with my other documents.`,
      timestamp: new Date(),
      attachments: [
        {
          type: "document",
          url: URL.createObjectURL(file),
          name: file.name,
          size: formatFileSize(file.size),
        },
      ],
    }
    setMessages((prev) => [...prev, userMessage])
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const regenerateResponse = (messageId: string) => {
    const messageIndex = messages.findIndex((m) => m.id === messageId)
    if (messageIndex > 0) {
      const previousMessage = messages[messageIndex - 1]
      if (previousMessage.type === "user") {
        setIsTyping(true)
        setTimeout(() => {
          const newResponse: Message = {
            id: Date.now().toString(),
            type: "ai",
            content: generateAIResponse(previousMessage.content),
            timestamp: new Date(),
            sources: ["document-1.pdf", "research-notes.pdf"],
          }
          setMessages((prev) => prev.map((m) => (m.id === messageId ? newResponse : m)))
          setIsTyping(false)
        }, 1500)
      }
    }
  }

  return (
    <Card className="h-full flex flex-col relative" {...chatDragProps}>
      {/* Chat-specific Drag Drop Overlay */}
      <DragDropOverlay
        isActive={isChatDragActive}
        isReject={isChatDragReject}
        message="Drop files to add to conversation"
        acceptedTypes={["image/*", "audio/*", ".pdf"]}
      />

      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Chat Interface
            {messages.length > 1 && (
              <Badge variant="secondary" className="ml-2">
                {messages.length - 1} messages
              </Badge>
            )}
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => setMessages(messages.slice(0, 1))}>
            Clear Chat
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${message.type === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarFallback
                    className={message.type === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}
                  >
                    {message.type === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </AvatarFallback>
                </Avatar>

                {/* Message Content */}
                <div
                  className={`flex-1 max-w-[80%] ${message.type === "user" ? "items-end" : "items-start"} flex flex-col`}
                >
                  <div
                    className={`
                      rounded-2xl px-4 py-3 text-sm relative group
                      ${
                        message.type === "user" ? "bg-primary text-primary-foreground" : "bg-muted border border-border"
                      }
                    `}
                  >
                    {/* Message Actions */}
                    <div
                      className={`
                        absolute top-2 opacity-0 group-hover:opacity-100 transition-opacity
                        ${message.type === "user" ? "-left-8" : "-right-8"}
                      `}
                    >
                      <div className="flex flex-col gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyMessage(message.content)}
                          className="h-6 w-6 p-0 bg-background/80 backdrop-blur-sm"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        {message.type === "ai" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => regenerateResponse(message.id)}
                            className="h-6 w-6 p-0 bg-background/80 backdrop-blur-sm"
                          >
                            <RefreshCw className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <p className="text-pretty leading-relaxed">{message.content}</p>

                    {/* Attachments */}
                    {message.attachments && message.attachments.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {message.attachments.map((attachment, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 p-2 bg-background/10 rounded-lg border border-border/20"
                          >
                            {attachment.type === "image" && <ImageIcon className="h-4 w-4" />}
                            {attachment.type === "audio" && <Mic className="h-4 w-4" />}
                            {attachment.type === "document" && <Paperclip className="h-4 w-4" />}
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium truncate">{attachment.name}</p>
                              {attachment.size && <p className="text-xs opacity-70">{attachment.size}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Sources */}
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {message.sources.map((source, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {source}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Timestamp */}
                  <p className="text-xs text-muted-foreground mt-1 px-1">{formatTime(message.timestamp)}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
              <Avatar className="w-8 h-8 flex-shrink-0">
                <AvatarFallback className="bg-muted">
                  <Bot className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-2xl px-4 py-3 flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce [animation-delay:0.1s]" />
                  <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce [animation-delay:0.2s]" />
                </div>
                <span className="text-sm text-muted-foreground">AI is thinking...</span>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Multimodal Input Panel */}
        <AnimatePresence>
          {showMultimodalInput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t pt-3 max-h-96 overflow-hidden"
            >
              <MultimodalInput
                onAudioRecorded={handleAudioRecorded}
                onImageAttached={handleImageAttached}
                onFileAttached={handleFileAttached}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Area */}
        <div className="border-t pt-4">
          <div className="flex items-end gap-2">
            <div className="flex-1 relative">
              <Textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about your documents..."
                className="min-h-[44px] max-h-32 resize-none pr-12"
                rows={1}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMultimodalInput(!showMultimodalInput)}
                className="absolute right-2 top-2 h-8 w-8 p-0"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
            </div>

            <Button
              variant={isRecording ? "destructive" : "outline"}
              size="sm"
              onClick={toggleRecording}
              className="h-11 w-11 p-0"
            >
              <Mic className={`h-4 w-4 ${isRecording ? "animate-pulse" : ""}`} />
            </Button>

            <Button variant="outline" size="sm" onClick={handleImageUpload} className="h-11 w-11 p-0 bg-transparent">
              <ImageIcon className="h-4 w-4" />
            </Button>

            <Button onClick={sendMessage} disabled={!inputValue.trim() || isTyping} className="h-11 w-11 p-0">
              <Send className="h-4 w-4" />
            </Button>
          </div>

          {isRecording && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"
            >
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              Recording... Speak your question
            </motion.div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,audio/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </CardContent>
    </Card>
  )
}
