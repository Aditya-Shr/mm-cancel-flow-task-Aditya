'use client';

import React from 'react';
import Button from '../ui/Button';

interface Props {
  onBackToJobs: () => void;
}

export default function StillLookingSuccessStep({ onBackToJobs }: Props) {
  // Mock end date - in real app this would come from subscription data
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 30); // 30 days from now

  return (
    <div className="flex flex-col lg:flex-row">
      {/* Left - content */}
      <div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Sorry to see you go, mate.
            </h2>
            <p className="text-xl font-semibold text-gray-900 mt-2">
              Thanks for being with us, and you're always welcome back.
            </p>
          </div>

          <div className="space-y-4">
            <p className="text-gray-700">
              Your subscription is set to end on {endDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}. You'll still have full access until then. No further charges after that.
            </p>
            
            <p className="text-gray-700">
              Changed your mind? You can reactivate anytime before your end date.
            </p>
          </div>

          <div className="pt-4">
            <Button 
              onClick={onBackToJobs} 
              variant="secondary" 
              className="w-full bg-[#8952fc] hover:bg-[#7c4afc] text-white"
            >
              Back to Jobs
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
