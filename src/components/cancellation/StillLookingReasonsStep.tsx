'use client';

import React, { useMemo, useState } from 'react';
import Button from '../ui/Button';

interface Props {
  onBack: () => void;
  onComplete: (payload: ReasonPayload) => void;
  onTakeOffer: () => void;
}

export type ReasonKey = 'too_expensive' | 'not_helpful' | 'not_relevant' | 'decided_not_to_move' | 'other';

export interface ReasonPayload {
  reason: ReasonKey;
  details: string; // price or text; keep as string for now
}

export default function StillLookingReasonsStep({ onBack, onComplete, onTakeOffer }: Props) {
  const [reason, setReason] = useState<ReasonKey | null>(null);
  const [text, setText] = useState('');
  const [price, setPrice] = useState('');
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const minChars = 25;

  const isTextReason = useMemo(() => {
    return reason !== 'too_expensive' && reason !== null;
  }, [reason]);

  const validation = useMemo(() => {
    if (!reason) return { valid: false, error: 'Please select a reason for cancelling*' };
    if (reason === 'too_expensive') {
      return { valid: price.trim().length > 0, error: 'Please enter the maximum you would be willing to pay*' };
    }
    return {
      valid: text.trim().length >= minChars,
      error: `Please enter at least ${minChars} characters so we can understand your feedback*`,
    };
  }, [reason, text, price]);

  const handleComplete = () => {
    setHasAttemptedSubmit(true);
    if (validation.valid && reason) {
      onComplete({ reason, details: reason === 'too_expensive' ? price.trim() : text.trim() });
    }
  };

  return (
    <div className="flex flex-col lg:flex-row">
      {/* Left */}
      <div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">What's the main reason for cancelling?</h2>
            <p className="text-gray-600 mt-2">Please take a minute to let us know why:</p>
          </div>

          {/* Reasons */}
          <div className="space-y-3">
            {(
              [
                { key: 'too_expensive', label: 'Too expensive' },
                { key: 'not_helpful', label: 'Platform not helpful' },
                { key: 'not_relevant', label: 'Not enough relevant jobs' },
                { key: 'decided_not_to_move', label: 'Decided not to move' },
                { key: 'other', label: 'Other' },
              ] as { key: ReasonKey; label: string }[]
            ).map((r) => (
              <label key={r.key} className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="reason"
                  className="h-4 w-4 text-[#8952fc] focus:ring-[#8952fc]"
                  checked={reason === r.key}
                  onChange={() => setReason(r.key)}
                />
                <span className="text-gray-800">{r.label}</span>
              </label>
            ))}
          </div>

          {/* Follow-up */}
          {reason && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900">
                {reason === 'too_expensive'
                  ? 'What would be the maximum you would be willing to pay?*'
                  : reason === 'not_helpful'
                  ? 'What can we change to make the platform more helpful?*'
                  : reason === 'not_relevant'
                  ? 'In which way can we make the jobs more relevant?*'
                  : reason === 'decided_not_to_move'
                  ? 'What changed for you to decide to not move?*'
                  : 'What would have helped you the most?*'}
              </label>

                             {reason === 'too_expensive' ? (
                 <input
                   type="text"
                   value={price}
                   onChange={(e) => setPrice(e.target.value)}
                   placeholder="$"
                   className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8952fc] ${
                     !validation.valid && hasAttemptedSubmit && reason === 'too_expensive' ? 'border-red-400' : 'border-gray-300'
                   }`}
                 />
               ) : (
                 <>
                   <textarea
                     value={text}
                     onChange={(e) => setText(e.target.value)}
                     placeholder="Enter reason here.."
                     className={`w-full h-32 p-4 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#8952fc] ${
                       !validation.valid && hasAttemptedSubmit && reason ? 'border-red-400' : 'border-gray-300'
                     }`}
                   />
                   <div className="text-gray-500 text-sm">
                     Min {minChars} characters ({text.length}/{minChars})
                   </div>
                 </>
               )}
               {!validation.valid && hasAttemptedSubmit && (
                 <div className="text-sm text-red-500">{validation.error}</div>
               )}
            </div>
          )}

          {/* CTAs */}
          <div className="space-y-3 pt-2">
            <Button variant="secondary" className="w-full bg-green-600 hover:bg-green-700" onClick={onTakeOffer}>
              Get $10.00 off | $15.00 <span className="line-through ml-2 text-white/70">$25.00</span>
            </Button>
            <Button
              onClick={handleComplete}
              disabled={!validation.valid}
              variant={validation.valid ? 'secondary' : 'primary'}
              className="w-full"
            >
              Complete cancellation
            </Button>
          </div>
        </div>
      </div>

      {/* Right - image */}
      <div className="flex-1 lg:flex-shrink-0">
        <div className="h-64 lg:h-full bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 rounded-r-lg overflow-hidden">
          <img src="/empire-state-compressed.jpg" alt="Empire State Building" className="w-full h-full object-cover" />
        </div>
      </div>
    </div>
  );
}


