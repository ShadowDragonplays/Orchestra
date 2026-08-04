import React, { useState } from 'react';
import { X, ThumbsUp, ThumbsDown, Send } from 'lucide-react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  messageId: string;
  initialRating: 'thumbs_up' | 'thumbs_down';
  onSubmit: (data: { message_id: string; rating: 'thumbs_up' | 'thumbs_down'; comment?: string; report_incorrect?: boolean }) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  messageId,
  initialRating,
  onSubmit,
}) => {
  const [rating, setRating] = useState<'thumbs_up' | 'thumbs_down'>(initialRating);
  const [comment, setComment] = useState('');
  const [reportIncorrect, setReportIncorrect] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      message_id: messageId,
      rating,
      comment: comment.trim() || undefined,
      report_incorrect: reportIncorrect,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 light:bg-white border border-slate-800 light:border-slate-300 shadow-2xl p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 className="text-lg font-bold text-slate-100 light:text-slate-900">Provide Response Feedback</h3>
        <p className="mt-1 text-xs text-slate-400">Help us improve Orchestra's RAG knowledge retrieval and LLM responses.</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setRating('thumbs_up')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                rating === 'thumbs_up'
                  ? 'bg-green-500/20 border-green-500 text-green-400'
                  : 'border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <ThumbsUp className="h-4 w-4" /> Accurate & Helpful
            </button>
            <button
              type="button"
              onClick={() => setRating('thumbs_down')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                rating === 'thumbs_down'
                  ? 'bg-red-500/20 border-red-500 text-red-400'
                  : 'border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <ThumbsDown className="h-4 w-4" /> Inaccurate / Irrelevant
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 light:text-slate-700 mb-1">
              Comments (Optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What could be improved in this response?"
              rows={3}
              className="w-full rounded-xl bg-slate-950 light:bg-slate-100 border border-slate-800 light:border-slate-300 p-3 text-xs text-slate-200 light:text-slate-900 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={reportIncorrect}
              onChange={(e) => setReportIncorrect(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-brand-600 focus:ring-0"
            />
            <span className="text-xs text-slate-400 light:text-slate-600 font-medium">
              Flag as potential hallucination or factual error
            </span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md"
            >
              <Send className="h-3.5 w-3.5" /> Submit Feedback
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
