'use client';

import React, { useState } from 'react';
import Button from '../ui/Button';

interface Props {
  onBack: () => void;
  onContinue: (answers: UsageAnswers) => void;
  onTakeOffer: () => void;
}

export interface UsageAnswers {
  rolesApplied: '0' | '1-5' | '6-20' | '20+' | null;
  companiesEmailed: '0' | '1-5' | '6-20' | '20+' | null;
  companiesInterviewed: '0' | '1-2' | '3-5' | '5+' | null;
}

export default function StillLookingUsageSurvey({ onBack, onContinue, onTakeOffer }: Props) {
  const [answers, setAnswers] = useState<UsageAnswers>({
    rolesApplied: null,
    companiesEmailed: null,
    companiesInterviewed: null,
  });

  const isValid = Object.values(answers).every(v => v !== null);

  const setAnswer = <K extends keyof UsageAnswers>(key: K, value: UsageAnswers[K]) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex flex-col lg:flex-row">
      {/* Left - questions */}
      <div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Help us understand how you were using Migrate Mate.
            </h2>
          </div>

          <div className="space-y-6">
            {/* Roles applied */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900">
                How many roles did you apply for through Migrate Mate?
              </label>
              <div className="flex space-x-3">
                {(['0','1-5','6-20','20+'] as const).map(opt => (
                  <button
                    key={opt}
                    onClick={() => setAnswer('rolesApplied', opt)}
                    className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                      answers.rolesApplied === opt ? 'border-[#8952fc] bg-[#8952fc] text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                    }`}
                  >{opt}</button>
                ))}
              </div>
            </div>

            {/* Companies emailed */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900">
                How many companies did you email directly?
              </label>
              <div className="flex space-x-3">
                {(['0','1-5','6-20','20+'] as const).map(opt => (
                  <button
                    key={opt}
                    onClick={() => setAnswer('companiesEmailed', opt)}
                    className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                      answers.companiesEmailed === opt ? 'border-[#8952fc] bg-[#8952fc] text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                    }`}
                  >{opt}</button>
                ))}
              </div>
            </div>

            {/* Companies interviewed */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900">
                How many different companies did you interview with?
              </label>
              <div className="flex space-x-3">
                {(['0','1-2','3-5','5+'] as const).map(opt => (
                  <button
                    key={opt}
                    onClick={() => setAnswer('companiesInterviewed', opt)}
                    className={`flex-1 px-4 py-3 rounded-lg border-2 transition-colors ${
                      answers.companiesInterviewed === opt ? 'border-[#8952fc] bg-[#8952fc] text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                    }`}
                  >{opt}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Green CTA and Continue */}
          <div className="space-y-3 pt-2">
            <Button variant="secondary" className="w-full bg-green-600 hover:bg-green-700" onClick={onTakeOffer}>
              Get $10.00 off | $15.00 <span className="line-through ml-2 text-white/70">$25.00</span>
            </Button>
            <Button onClick={() => isValid && onContinue(answers)} disabled={!isValid} variant={isValid ? 'secondary' : 'primary'} className="w-full">
              Continue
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
