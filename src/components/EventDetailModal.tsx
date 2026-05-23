import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  MapPin, 
  Calendar, 
  Clock, 
  User, 
  Download, 
  Upload, 
  MessageSquare, 
  Image as ImageIcon,
  Check,
  Star,
  Smile,
  Meh,
  Frown,
  Sparkles,
  Loader2,
  FileImage,
  AlertCircle
} from "lucide-react";
import { Event } from "../types";

interface EventDetailModalProps {
  event: Event;
  isOpen: boolean;
  onClose: () => void;
  onImageUploaded: () => void;
  userRole: "attendee" | "organizer";
}

export function EventDetailModal({ event, isOpen, onClose, onImageUploaded, userRole }: EventDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"feedback" | "photos">("feedback");
  const [uploaderName, setUploaderName] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and Drop Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setUploadError("Only image files (.jpg, .png, .webp, .jpeg) can be uploaded.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) { // 8MB limit
      setUploadError("Selected image is too large. Choose an image under 8MB.");
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64String = reader.result as string;
      await uploadImageAsset(base64String, file.name);
    };
    reader.onerror = () => {
      setUploadError("Failed to convert image to base64.");
    };
    reader.readAsDataURL(file);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const uploadImageAsset = async (dataUrl: string, fileName: string) => {
    setIsUploading(true);
    try {
      const response = await fetch(`/api/events/${event.id}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uploaderName: uploaderName.trim() || "Anonymous Attendee",
          fileName,
          dataUrl
        })
      });

      if (!response.ok) {
        throw new Error("Unable to save image captured in event.");
      }

      onImageUploaded();
      setUploaderName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: any) {
      setUploadError(err.message || "Something went wrong during saving.");
    } finally {
      setIsUploading(false);
    }
  };

  const downloadImageResource = (url: string, fileName: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `event-${event.id}-${fileName}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 md:p-6" id="event-detail-modal-overlay">
          {/* Backdrop */}
          <motion.div 
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div 
            className="relative bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl shadow-xl w-full max-w-4xl max-h-[88vh] overflow-hidden z-10 flex flex-col"
            initial={{ scale: 0.98, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: 15 }}
            transition={{ duration: 0.2 }}
            id="event-detail-modal"
          >
            {/* Left Top Close */}
            <button 
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/80 dark:bg-stone-900/80 border border-stone-100 dark:border-stone-800 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-white dark:hover:bg-stone-800 shadow-xs z-20 transition-all cursor-pointer"
              id="close-detail-modal-btn"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Event Hero Banner */}
            <div className="relative h-48 md:h-56 bg-stone-900 overflow-hidden shrink-0">
              <img 
                src={event.bannerUrl} 
                alt={event.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/30 to-transparent" />
              
              {/* Event category tag */}
              <div className="absolute top-5 left-5 flex space-x-2">
                <span className="text-[10px] font-bold uppercase tracking-widest bg-stone-950 border border-stone-800 text-stone-300 px-3 py-1 rounded-sm shadow-xs">
                  {event.category}
                </span>
                {event.status === "present" && (
                  <span className="text-[10px] font-bold uppercase tracking-widest bg-emerald-600 border border-stone-805 text-white px-3 py-1 rounded-sm shadow-xs">
                    ACTIVE NOW
                  </span>
                )}
                {event.status === "upcoming" && (
                  <span className="text-[10px] font-bold uppercase tracking-widest bg-stone-105 text-stone-900 dark:bg-stone-800 dark:text-stone-100 border border-stone-200 dark:border-stone-700 px-3 py-1 rounded-sm shadow-xs">
                    UPCOMING
                  </span>
                )}
              </div>

              {/* Event quick details inside hero */}
              <div className="absolute bottom-5 left-5 right-5 text-left p-1">
                <h1 className="text-lg md:text-2xl font-semibold text-white tracking-tight leading-tight">
                  {event.title}
                </h1>
                
                <div className="flex flex-wrap items-center text-stone-300 gap-x-5 gap-y-1.5 mt-2.5 text-xs font-normal">
                  <div className="flex items-center space-x-1.5">
                    <User className="w-4 h-4 text-stone-400 shrink-0" />
                    <span>Mentor: {event.speaker} (<span className="text-stone-400 text-[11px] font-light">{event.speakerTitle}</span>)</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="w-4 h-4 text-stone-400 shrink-0" />
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <MapPin className="w-4 h-4 text-stone-400 shrink-0" />
                    <span>{event.location}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs bar */}
            <div className="flex bg-stone-50 dark:bg-stone-950 border-b border-stone-150 dark:border-stone-805 px-6 py-2.5 shrink-0 justify-between items-center" id="detail-modal-tabs">
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveTab("feedback")}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-2 cursor-pointer ${activeTab === "feedback" ? 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-3xs text-stone-900 dark:text-white' : 'text-stone-405 hover:text-stone-700 dark:hover:text-stone-300'}`}
                  id="tab-btn-feedback"
                >
                  <MessageSquare className="w-4 h-4 text-stone-400" />
                  <span>Attendee Reviews ({event.feedback.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab("photos")}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-2 cursor-pointer ${activeTab === "photos" ? 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-3xs text-stone-900 dark:text-white' : 'text-stone-405 hover:text-stone-700 dark:hover:text-stone-300'}`}
                  id="tab-btn-photos"
                >
                  <ImageIcon className="w-4 h-4 text-stone-400" />
                  <span>Shared Slides & Gallery ({event.images.length})</span>
                </button>
              </div>

              {/* Registrants counter */}
              <span className="text-xs font-semibold text-stone-400 font-mono hidden md:inline">
                RSVP Seats: <span className="text-stone-900 dark:text-stone-100 font-bold">{event.attendeesCount} registrants</span>
              </span>
            </div>

            {/* Modal Scrollable Contents area */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8" id="detail-modal-content-area">
              
              {/* TAB 1: SUBMITTED FEEDBACK & AI RECOMMENDATIONS */}
              {activeTab === "feedback" && (
                <div className="space-y-6" id="feedback-tab-content">
                  {event.feedback.length === 0 ? (
                    <div className="py-16 text-center bg-stone-50 dark:bg-stone-950/40 border border-dashed border-stone-200 dark:border-stone-800 rounded-lg p-6">
                      <MessageSquare className="w-10 h-10 text-stone-300 dark:text-stone-700 mx-auto mb-3" />
                      <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">No Review Records Found</h3>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-sm mx-auto">
                        Be the first to submit structural feedback for this tech event.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {event.feedback.map((f) => {
                        const fAvg = Math.round(((f.rating1 + f.rating2 + f.rating3 + f.rating4 + f.rating5 + f.rating6) / 6) * 10) / 10;
                        return (
                          <div key={f.id} className="border border-stone-200/80 dark:border-stone-800 rounded-lg bg-white dark:bg-stone-900 p-5 shadow-3xs space-y-4 text-left">
                            {/* Review Top stats */}
                            <div className="flex flex-wrap justify-between items-start gap-2 border-b border-stone-100 dark:border-stone-805 pb-3">
                              <div>
                                <h4 className="text-xs font-semibold text-stone-805 dark:text-stone-200 flex items-center">
                                  <User className="w-3.5 h-3.5 text-stone-400 mr-1.5" />
                                  {f.attendeeName}
                                </h4>
                                <span className="text-[9px] text-stone-400 font-medium font-mono">{new Date(f.createdAt).toLocaleString()}</span>
                              </div>

                              <div className="flex items-center space-x-2.5">
                                {/* Sentiment tag */}
                                <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded text-[10px] font-semibold border ${f.sentiment === "positive" ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 border-stone-900' : f.sentiment === "negative" ? 'bg-rose-50 dark:bg-rose-955/20 text-rose-700 dark:text-rose-400 border-rose-150' : 'bg-stone-100 dark:bg-stone-800/40 text-stone-605 border-stone-200'}`}>
                                  {f.sentiment === "positive" && <Smile className="w-3.5 h-3.5" />}
                                  {f.sentiment === "neutral" && <Meh className="w-3.5 h-3.5" />}
                                  {f.sentiment === "negative" && <Frown className="w-3.5 h-3.5" />}
                                  <span className="capitalize">{f.sentiment} Sentiment</span>
                                </div>

                                {/* Avg rating indicator */}
                                <div className="text-xs font-bold bg-stone-50 dark:bg-stone-950 rounded-md p-1 px-2 border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 flex items-center space-x-0.5 font-mono">
                                  <Star className="w-3.5 h-3.5 fill-stone-950 text-stone-950 dark:fill-stone-100 dark:text-stone-100" />
                                  <span>{fAvg} Avg</span>
                                </div>
                              </div>
                            </div>

                            {/* Detailed Star breakdowns in 6 mini cards */}
                            <div className="grid grid-cols-2 md:grid-cols-6 gap-2 bg-stone-50/50 dark:bg-stone-950/30 rounded-lg p-3 border border-stone-100 dark:border-stone-800">
                              {[
                                { key: "Content", val: f.rating1 },
                                { key: "Speaker", val: f.rating2 },
                                { key: "Venue", val: f.rating3 },
                                { key: "Pacing", val: f.rating4 },
                                { key: "Labs", val: f.rating5 },
                                { key: "Interact", val: f.rating6 }
                              ].map((starObj, idx) => (
                                <div key={idx} className="text-center p-1 border-r border-stone-150 dark:border-stone-800 last:border-0">
                                  <p className="text-[9px] text-stone-400 uppercase font-bold tracking-tight">{starObj.key}</p>
                                  <p className="text-xs font-mono text-stone-800 dark:text-stone-200 font-semibold mt-0.5">{starObj.val}/5</p>
                                </div>
                              ))}
                            </div>

                            {/* Attendant input Comments */}
                            <div className="space-y-1">
                              <p className="text-[9px] font-bold text-stone-400 uppercase tracking-wider text-left">Review Transcript</p>
                              <p className="text-xs font-normal text-stone-700 dark:text-stone-300 leading-relaxed bg-stone-50/25 dark:bg-stone-950/15 border border-stone-100 dark:border-stone-800 p-3 rounded-md text-left">
                                "{f.comments}"
                              </p>
                            </div>

                            {/* Gemini Suggestion Model Suggestion/Action Point */}
                            {f.aiReply && (
                              <div className="bg-stone-950 border border-stone-850 p-4 rounded-lg relative shadow-xs mt-3 text-white text-left font-sans">
                                <span className="absolute -top-2 px-2.5 py-0.5 bg-stone-100 hover:bg-white text-stone-900 border border-stone-200 rounded text-[9px] font-bold uppercase tracking-widest flex items-center shadow-xs">
                                  <Sparkles className="w-2.5 h-2.5 mr-1" />
                                  Course Assistant Response
                                </span>
                                <div className="mt-1 leading-relaxed text-stone-200 text-xs font-normal">
                                  <p className="leading-relaxed">
                                    {f.aiReply}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: PHOTO SNAPSHOT UPLOADER & DOWNLOADABLE GALLERY */}
              {activeTab === "photos" && (
                <div className="space-y-6" id="photos-tab-content">
                  
                  {/* Photo Uploader Widget Panel */}
                  <div className="bg-stone-50/80 dark:bg-stone-950/20 border border-stone-200 dark:border-stone-800 rounded-lg p-5 space-y-4 shadow-3xs text-left">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-stone-405 flex items-center">
                        <Upload className="w-4 h-4 text-stone-500 mr-2" />
                        Upload Session Captured Slide or Snapshot
                      </h3>
                      <p className="text-[10px] text-stone-400 mt-1">
                        Upload diagram snapshots, workbook guides, or panel captures to share with other attendees.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Name input */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-700 dark:text-stone-300">Uploader Name</label>
                        <input
                          type="text"
                          placeholder="Optional (defaults to Anonymous)"
                          value={uploaderName}
                          onChange={(e) => setUploaderName(e.target.value)}
                          className="w-full text-xs px-3.5 py-2 bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-md focus:outline-hidden focus:border-stone-450 text-stone-800 dark:text-stone-100 placeholder-stone-400 font-medium h-10 transition-all"
                        />
                      </div>

                      {/* Drag & Drop Box */}
                      <div 
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        onClick={triggerFileSelect}
                        className={`border-2 border-dashed rounded-md p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-1 h-24 bg-white dark:bg-stone-900 ${isDragActive ? 'border-stone-900 bg-stone-50 dark:bg-stone-950' : 'border-stone-200 dark:border-stone-800 hover:border-stone-300'}`}
                      >
                        <input 
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept="image/*"
                          className="hidden"
                        />
                        {isUploading ? (
                          <div className="flex items-center space-x-1.5 text-stone-500 font-bold animate-pulse">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span className="text-[11px]">Processing slide data...</span>
                          </div>
                        ) : (
                          <>
                            <FileImage className="w-5 h-5 text-stone-400 shrink-0" />
                            <div>
                              <p className="text-[11px] font-semibold text-stone-750 dark:text-stone-300">Drag slide snapshot, or <span className="underline font-bold">browse files</span></p>
                              <p className="text-[9px] text-stone-400">Max size 8MB</p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {uploadError && (
                      <div className="text-[10px] text-stone-900 dark:text-stone-100 bg-stone-55 dark:bg-stone-950 border border-stone-250 dark:border-stone-800 p-2.5 rounded-md flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1.5 shrink-0 text-stone-404" />
                        <span>{uploadError}</span>
                      </div>
                    )}
                  </div>

                  {/* Shared Images Loop */}
                  <div className="text-left">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 border-b border-stone-100 dark:border-stone-850 pb-2 mb-4">
                      Captured Sprints Panel ({event.images.length} shared assets)
                    </h3>

                    {event.images.length === 0 ? (
                      <div className="py-12 bg-stone-50 dark:bg-stone-955 border border-dashed border-stone-200 dark:border-stone-800 rounded-lg text-center text-stone-400 text-xs">
                        No captures submitted yet. Share some whiteboard outlines or slide snapshot folders first.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" id="event-photos-grid">
                        {event.images.map((img) => (
                          <div key={img.id} className="group relative border border-stone-100 dark:border-stone-800 rounded-lg bg-stone-50 dark:bg-stone-950 overflow-hidden h-40 shadow-xs flex flex-col justify-between">
                            <img 
                              src={img.url} 
                              alt={img.fileName}
                              className="absolute inset-0 w-full h-full object-cover group-hover:scale-101 transition-transform duration-300"
                              referrerPolicy="no-referrer"
                            />
                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-stone-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3" />

                            <div className="relative p-2 h-full flex flex-col justify-end z-10">
                              <div className="flex justify-between items-end w-full backdrop-blur-md bg-stone-900/80 dark:bg-stone-950/90 p-2.5 rounded-lg border border-white/5 dark:border-stone-800">
                                <div className="max-w-[110px] truncate text-left">
                                  <p className="text-[10px] text-white font-semibold truncate leading-none">{img.fileName}</p>
                                  <p className="text-[9px] text-stone-400 truncate mt-1">Mentor / Attendee: {img.uploaderName}</p>
                                </div>
                                <button
                                  onClick={() => downloadImageResource(img.url, img.fileName)}
                                  className="p-1.5 rounded-md bg-white text-stone-900 hover:bg-stone-100 cursor-pointer"
                                  title="Download asset"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-stone-150 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950 text-[10px] text-stone-400 flex flex-wrap justify-between items-center gap-2 font-mono shrink-0">
              <span className="flex items-center">
                <Check className="w-4 h-4 text-stone-500 mr-1" />
                Engineering Alignment Module
              </span>
              <span>Course Index: {event.id}</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
