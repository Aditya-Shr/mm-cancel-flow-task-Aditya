'use client';

import React from 'react';
import Button from '../ui/Button';

interface JobFoundSuccessStepProps {
  onFinish: () => void;
  needsVisaHelp: boolean;
}

export default function JobFoundSuccessStep({ 
  onFinish, 
  needsVisaHelp 
}: JobFoundSuccessStepProps) {
  return (
    <div className="flex flex-col lg:flex-row">
      {/* Left Section - Success Content */}
      <div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
        <div className="space-y-8">
          {/* Main Content */}
          {!needsVisaHelp ? (
            // "No help with visa" - User has visa sorted
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
                  All done, your cancellation's been processed.
                </h2>
              </div>
              <div>
                <p className="text-gray-600 leading-relaxed text-lg">
                  We're stoked to hear you've landed a job and sorted your visa. Big congrats from the team. 🎉
                </p>
              </div>
            </div>
          ) : (
            // "Help with visa" - User needs visa help
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
                  Your cancellation's all sorted, mate, no more charges.
                </h2>
              </div>
              
              {/* Mihailo Profile Section */}
              <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0">
                  <img
                    src="/mihailo-profile.jpeg"
                    alt="Mihailo Bozic"
                    className="w-16 h-16 rounded-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Mihailo Bozic</h3>
                  <p className="text-gray-600">mihailo@migratomate.co</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <p className="text-gray-600 leading-relaxed">
                  I'll be reaching out soon to help with the visa side of things.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  We've got your back, whether it's questions, paperwork, or just figuring out your options.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Keep an eye on your inbox, I'll be in touch shortly.
                </p>
              </div>
            </div>
          )}

          {/* Finish Button */}
          <div className="pt-4">
            <Button
              onClick={onFinish}
              variant="secondary"
              className="w-full"
            >
              Finish
            </Button>
          </div>
        </div>
      </div>

      {/* Right Section - Empire State Building Image */}
      <div className="flex-1 lg:flex-shrink-0">
        <div className="h-64 lg:h-full bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 rounded-r-lg overflow-hidden">
          <img
            src="/empire-state-compressed.jpg"
            alt="Empire State Building"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
