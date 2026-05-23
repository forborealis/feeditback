import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Star, Sparkles, Send, Loader2 } from "lucide-react";
import { Event } from "../types";

interface FeedbackFormModalProps {
  event: Event;
  isOpen: boolean;
  onClose: () => void;
  onFeedbackSubmitted: () => void;
}

export function FeedbackFormModal({ event, isOpen, onClose, onFeedbackSubmitted }: FeedbackFormModalProps) {
  const [attendeeName, setAttendeeName] = useState("");
  
  // Specific ratings state (1 to 5)
  const [rating1, setRating1] = useState(5); // Content Relevance
  const [rating2, setRating2] = useState(5); // Speaker Delivery
  const [rating3, setRating3] = useState(5); // Venue Comfort
  const [rating4, setRating4] = useState(5); // Session Pacing
  const [rating5, setRating5] = useState(5); // Labs Utility
  const [rating6, setRating6] = useState(5); // Networking Scope

  const [comments, setComments] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<string | null>(null);

  const questions = [
    {
      id: 1,
      name: "Content Relevance & Depth",
      description: "How relevant, comprehensive, and accurate was the presentation material?",
      value: rating1,
      setter: setRating1
    },
    {
      id: 2,
      name: "Speaker Delivery & Technical Clarity",
      description: "How effective was the speaker at articulating concepts and answering Q&A?",
      value: rating2,
      setter: setRating2
    },
    {
      id: 3,
      name: "Venue Hardware & Logistic Reliability",
      description: "How would you rate physical seating, acoustics, projection, or platform bandwidth?",
      value: rating3,
      setter: setRating3
    },
    {
      id: 4,
      name: "Session Duration & Structural Pacing",
      description: "Did the layout avoid being rushed or dragged out? Was the duration appropriate?",
      value: rating4,
      setter: setRating4
    },
    {
      id: 5,
      name: "Practical Workshops & Repository Labs",
      description: "How helpful and functional were the training exercises, sandbox activities, or documentation guides?",
      value: rating5,
      setter: setRating5
    },
    {
      id: 6,
      name: "Audience Engagement & Brainstorming",
      description: "Rate the opportunities for group discussions, brainstorms, or peer interaction.",
      value: rating6,
      setter: setRating6
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comments.trim()) {
      setErrorState("Please supply comments inside the insights box to run sentiment analysis.");
      return;
    }

    setIsSubmitting(true);
    setErrorState(null);

    try {
      const response = await fetch(`/api/events/${event.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attendeeName: attendeeName.trim() || "Anonymous Attendee",
          rating1,
          rating2,
          rating3,
          rating4,
          rating5,
          rating6,
          comments: comments.trim()
        })
      });

      if (!response.ok) {
        throw new Error("Failed to submit feedback. Please check server state.");
      }

      onFeedbackSubmitted();
      // Reset state
      setComments("");
      setAttendeeName("");
      setRating1(5);
      setRating2(5);
      setRating3(5);
      setRating4(5);
      setRating5(5);
      setRating6(5);
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorState(err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans" id="feedback-modal-overlay">
          {/* Backdrop */}
          <motion.div 
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal Content */}
          <motion.div 
            className="relative bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-850 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10 flex flex-col"
            initial={{ scale: 0.98, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            id="feedback-form-modal"
          >
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-stone-150 dark:border-stone-800 bg-stone-50/55 dark:bg-stone-950 text-left">
              <div>
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block mb-0.5">Attendee Portal</span>
                <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100 tracking-tight leading-none mt-1">
                  Leave Course Feedback
                </h2>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
                id="close-feedback-modal-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6 flex-1 text-left">
              {/* Attendee Info Row */}
              <div className="p-5 bg-stone-50/50 dark:bg-stone-950/20 border border-stone-200 dark:border-stone-800 rounded-lg space-y-2">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block">
                  Your Full Name (Optional)
                </label>
                <input 
                  type="text"
                  placeholder="Leave blank to submit anonymously"
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-md focus:outline-hidden focus:border-stone-400 dark:focus:border-stone-700 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-605 font-medium h-10 transition-all"
                  id="attendee-name-input"
                />
              </div>

              {/* Specific Questions Rating Scales (Questions 1-6) */}
              <div className="space-y-4" id="rating-questions-block">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-stone-400 border-b border-stone-100 dark:border-stone-850 pb-2">
                  Session Metrics (Questions 1 - 6)
                </h3>
                
                {questions.map((q) => (
                  <div key={q.id} className="flex flex-col md:flex-row md:items-center justify-between p-3.5 rounded-lg border border-stone-200/85 dark:border-stone-800 hover:bg-stone-50/40 dark:hover:bg-stone-950/10 transition-all space-y-3 md:space-y-0">
                    <div className="max-w-md">
                      <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 flex items-center">
                        <span className="w-4 h-4 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-305 flex items-center justify-center text-[10px] font-bold mr-2 border border-stone-200 dark:border-stone-700">
                          {q.id}
                        </span>
                        {q.name}
                      </span>
                      <p className="text-[10px] text-stone-400 dark:text-stone-500 font-normal mt-1 leading-relaxed pl-6 text-left">
                        {q.description}
                      </p>
                    </div>

                    {/* Interactive Star component */}
                    <div className="flex items-center space-x-1 pl-6 md:pl-0">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => q.setter(star)}
                          className="p-1 cursor-pointer transition-transform duration-100 hover:scale-105 active:scale-95 group"
                          title={`${star} stars`}
                        >
                          <Star 
                            className={`w-5 h-5 transition-all ${
                              star <= q.value 
                                ? "fill-stone-900 text-stone-900 dark:fill-stone-100 dark:text-stone-100 scale-100" 
                                : "text-stone-200 dark:text-stone-700 hover:text-stone-300"
                            }`} 
                          />
                        </button>
                      ))}
                      <span className="text-[10px] font-mono text-stone-405 dark:text-stone-500 bg-stone-50 dark:bg-stone-950 px-1.5 py-0.5 rounded ml-1.5 font-bold border border-stone-100 dark:border-stone-850">
                        {q.value}/5
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Question 7: Sentiment Text Box */}
              <div className="space-y-2.5 font-sans" id="comment-textbox-block">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 flex items-center">
                    <span className="w-4 h-4 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-305 flex items-center justify-center text-[10px] font-bold mr-2 border border-stone-200 dark:border-stone-700">
                      7
                    </span>
                    Comments & Open-Ended Evaluation
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-stone-500 flex items-center font-mono">
                    <Sparkles className="w-3.5 h-3.5 mr-1 text-stone-400" />
                    Refining feedback parsing
                  </span>
                </div>
                <p className="text-[10px] text-stone-400 dark:text-stone-500 leading-normal pl-6">
                  Include actionable thoughts, loved areas, and optimization guidance. Sentiment triggers are run on top of English/Tagalog reviews to yield metrics.
                </p>
                
                <div className="pl-6 mt-2">
                  <textarea 
                    rows={4}
                    placeholder="Provide your in-depth comments here..."
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="w-full text-xs p-3.5 bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-801 rounded-lg focus:outline-hidden focus:border-stone-400 dark:focus:border-stone-700 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-605 font-medium leading-relaxed transition-all"
                    required
                    id="feedback-text-comments"
                  />
                </div>
              </div>

              {/* Errors and Actions */}
              {errorState && (
                <div className="text-xs text-stone-900 dark:text-stone-100 bg-stone-100 dark:bg-stone-850 border border-stone-200 dark:border-stone-700 p-3 rounded-lg flex items-center pl-6">
                  <span className="font-bold">Error:</span>&nbsp;{errorState}
                </div>
              )}

              <div className="flex space-x-3 pl-6">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-bold rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-405 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors disabled:opacity-50 cursor-pointer h-10"
                  id="cancel-feedback-form-btn"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 text-xs font-bold bg-stone-900 dark:bg-white text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-stone-100 px-6 py-2 rounded-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-75 cursor-pointer h-10"
                  id="submit-feedback-form-btn"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Running Sentiment Analysis...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Review</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
