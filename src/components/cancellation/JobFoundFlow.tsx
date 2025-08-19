'use client';

import React, { useState } from 'react';
import Button from '../ui/Button';

interface JobFoundFlowProps {
  onBack: () => void;
  onContinue: (surveyData: JobSurveyData) => void;
}

export interface JobSurveyData {
  foundWithMigrateMate: 'yes' | 'no' | null;
  rolesApplied: '0' | '1-5' | '6-20' | '20+' | null;
  companiesEmailed: '0' | '1-5' | '6-20' | '20+' | null;
  companiesInterviewed: '0' | '1-2' | '3-5' | '5+' | null;
}

export default function JobFoundFlow({ onBack, onContinue }: JobFoundFlowProps) {
  const [surveyData, setSurveyData] = useState<JobSurveyData>({
    foundWithMigrateMate: null,
    rolesApplied: null,
    companiesEmailed: null,
    companiesInterviewed: null
  });

  const isFormComplete = Object.values(surveyData).every(value => value !== null);

  const handleOptionSelect = (question: keyof JobSurveyData, value: any) => {
    setSurveyData(prev => ({
      ...prev,
      [question]: value
    }));
  };

  const handleContinue = () => {
    if (isFormComplete) {
      onContinue(surveyData);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row">
      {/* Left Section - Survey Content */}
      <div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
        <div className="space-y-8">
          {/* Main Heading */}
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Congrats on the new role! 🎉
            </h2>
          </div>

          {/* Survey Questions */}
          <div className="space-y-6">
            {/* Question 1: Did you find this job with MigrateMate? */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900">
                Did you find this job with MigrateMate?*
              </label>
              <div className="flex space-x-3">
                {['yes', 'no'].map((option) => (
                  <button
                    key={option}
                    onClick={() => handleOptionSelect('foundWithMigrateMate', option)}
                    className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                      surveyData.foundWithMigrateMate === option
                        ? 'border-[#8952fc] bg-[#8952fc] text-white'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                    }`}
                  >
                    {option === 'yes' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>

            {/* Question 2: How many roles did you apply for through Migrate Mate? */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900">
                How many roles did you apply for through Migrate Mate?*
              </label>
              <div className="flex space-x-3">
                {['0', '1-5', '6-20', '20+'].map((option) => (
                  <button
                    key={option}
                    onClick={() => handleOptionSelect('rolesApplied', option)}
                    className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                      surveyData.rolesApplied === option
                        ? 'border-[#8952fc] bg-[#8952fc] text-white'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Question 3: How many companies did you email directly? */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900">
                How many companies did you email directly?*
              </label>
              <div className="flex space-x-3">
                {['0', '1-5', '6-20', '20+'].map((option) => (
                  <button
                    key={option}
                    onClick={() => handleOptionSelect('companiesEmailed', option)}
                    className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                      surveyData.companiesEmailed === option
                        ? 'border-[#8952fc] bg-[#8952fc] text-white'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Question 4: How many different companies did you interview with? */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900">
                How many different companies did you interview with?*
              </label>
              <div className="flex space-x-3">
                {['0', '1-2', '3-5', '5+'].map((option) => (
                  <button
                    key={option}
                    onClick={() => handleOptionSelect('companiesInterviewed', option)}
                    className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                      surveyData.companiesInterviewed === option
                        ? 'border-[#8952fc] bg-[#8952fc] text-white'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Continue Button */}
          <div className="pt-4">
            <Button
              onClick={handleContinue}
              disabled={!isFormComplete}
              variant={isFormComplete ? 'secondary' : 'primary'}
              className="w-full"
            >
              Continue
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
