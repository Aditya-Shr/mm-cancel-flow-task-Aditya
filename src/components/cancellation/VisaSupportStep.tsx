'use client';

import React, { useState } from 'react';
import Button from '../ui/Button';

interface VisaSupportStepProps {
  onBack: () => void;
  onComplete: (visaData: VisaData) => void;
  foundWithMigrateMate: boolean;
}

export interface VisaData {
  hasCompanyLawyer: 'yes' | 'no' | null;
  visaType: string;
}

export default function VisaSupportStep({ 
  onBack, 
  onComplete, 
  foundWithMigrateMate 
}: VisaSupportStepProps) {
  const [visaData, setVisaData] = useState<VisaData>({
    hasCompanyLawyer: null,
    visaType: ''
  });

  const isFormValid = visaData.hasCompanyLawyer !== null && visaData.visaType.trim().length > 0;

  const handleLawyerSelection = (hasLawyer: 'yes' | 'no') => {
    setVisaData(prev => ({
      ...prev,
      hasCompanyLawyer: hasLawyer
    }));
  };

  const handleVisaTypeChange = (visaType: string) => {
    setVisaData(prev => ({
      ...prev,
      visaType
    }));
  };

  const handleComplete = () => {
    if (isFormValid) {
      onComplete(visaData);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row">
      {/* Left Section - Visa Support Content */}
      <div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
        <div className="space-y-8">
          {/* Main Heading */}
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
              {foundWithMigrateMate 
                ? "We helped you land the job, now let's help you secure your visa."
                : "You landed the job! That's what we live for."
              }
            </h2>
          </div>

          {/* Supporting Text (only for non-MigrateMate users) */}
          {!foundWithMigrateMate && (
            <div>
              <p className="text-gray-600 leading-relaxed">
                Even if it wasn't through Migrate Mate, let us help get your visa sorted.
              </p>
            </div>
          )}

          {/* Visa Lawyer Question */}
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-900">
              Is your company providing an immigration lawyer to help with your visa?
            </label>
            <div className="flex space-x-3">
              {['yes', 'no'].map((option) => (
                <button
                  key={option}
                  onClick={() => handleLawyerSelection(option as 'yes' | 'no')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                    visaData.hasCompanyLawyer === option
                      ? 'border-[#8952fc] bg-[#8952fc] text-white'
                      : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                  }`}
                >
                  {option === 'yes' ? 'Yes' : 'No'}
                </button>
              ))}
            </div>
          </div>

          {/* Conditional Content Based on Lawyer Answer */}
          {visaData.hasCompanyLawyer === 'yes' && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900">
                What visa will you be applying for?*
              </label>
              <input
                type="text"
                value={visaData.visaType}
                onChange={(e) => handleVisaTypeChange(e.target.value)}
                placeholder="e.g., H-1B, L-1, E-3..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8952fc] focus:border-transparent"
              />
            </div>
          )}

          {visaData.hasCompanyLawyer === 'no' && (
            <div className="space-y-3">
              <p className="text-gray-600">
                We can connect you with one of our trusted partners.
              </p>
              <label className="block text-sm font-medium text-gray-900">
                Which visa would you like to apply for?*
              </label>
              <input
                type="text"
                value={visaData.visaType}
                onChange={(e) => handleVisaTypeChange(e.target.value)}
                placeholder="e.g., H-1B, L-1, E-3..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8952fc] focus:border-transparent"
              />
            </div>
          )}

          {/* Complete Cancellation Button */}
          <div className="pt-4">
            <Button
              onClick={handleComplete}
              disabled={!isFormValid}
              variant={isFormValid ? 'secondary' : 'primary'}
              className="w-full"
            >
              Complete cancellation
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
