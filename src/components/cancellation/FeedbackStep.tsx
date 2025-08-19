'use client';

import React, { useState } from 'react';
import Button from '../ui/Button';

interface FeedbackStepProps {
  onBack: () => void;
  onContinue: (feedback: string) => void;
}

export default function FeedbackStep({ onBack, onContinue }: FeedbackStepProps) {
  const [feedback, setFeedback] = useState('');
  const minCharacters = 25;
  const isFormValid = feedback.length >= minCharacters;

  const handleContinue = () => {
    if (isFormValid) {
      onContinue(feedback);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row">
      {/* Left Section - Feedback Content */}
      <div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
        <div className="space-y-8">
          {/* Main Question */}
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
              What's one thing you wish we could've helped you with?
            </h2>
          </div>

          {/* Supporting Text */}
          <div>
            <p className="text-gray-600 leading-relaxed">
              We're always looking to improve, your thoughts can help us make Migrate Mate more useful for others.*
            </p>
          </div>

          {/* Feedback Text Area */}
          <div className="space-y-3">
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Tell us what we could have done better..."
              className="w-full h-32 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#8952fc] focus:border-transparent"
              maxLength={500}
            />
            
            {/* Character Count */}
            <div className="text-sm text-gray-500">
              Min {minCharacters} characters ({feedback.length}/{minCharacters})
            </div>
          </div>

          {/* Continue Button */}
          <div className="pt-4">
            <Button
              onClick={handleContinue}
              disabled={!isFormValid}
              variant={isFormValid ? 'secondary' : 'primary'}
              className="w-full"
            >
              Continue
            </Button>
          </div>
        </div>
      </div>

      {/* Right - image */}
      <div className="hidden lg:block lg:w-1/3 bg-gray-100 p-2">
        <div
          className="w-full h-full bg-cover bg-center rounded-lg"
          style={{ backgroundImage: "url('/empire-state-compressed.jpg')" }}
        />
      </div>
    </div>
  );
}
