'use client';

import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import JobFoundFlow, { JobSurveyData } from './JobFoundFlow';
import FeedbackStep from './FeedbackStep';
import VisaSupportStep, { VisaData } from './VisaSupportStep';
import JobFoundSuccessStep from './JobFoundSuccessStep';
import StillLookingOfferStep from './StillLookingOfferStep';
import StillLookingAcceptedA from './StillLookingAcceptedA';
import StillLookingAcceptedB from './StillLookingAcceptedB';
import StillLookingUsageSurvey, { UsageAnswers } from './StillLookingUsageSurvey';
import StillLookingReasonsStep, { ReasonPayload } from './StillLookingReasonsStep';
import StillLookingSuccessStep from './StillLookingSuccessStep';
import { useCancellationNavigation, CancellationStep, CancellationFlow } from '../../lib/navigation';
import { assignDeterministicVariant } from '../../lib/ab';
import { saveJobSurveyData, saveUsageSurveyData, saveCancellationData, saveJobFoundCompletion, getABVariant, calculateDiscountedPrice } from '../../lib/database';

interface CancellationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJobFound: (surveyData: JobSurveyData) => void;
  onStillLooking: () => void;
  initialStep?: CancellationStep;
  initialFlow?: string;
}

export default function CancellationModal({ 
  isOpen, 
  onClose, 
  onJobFound, 
  onStillLooking,
  initialStep = 'initial',
  initialFlow = ''
}: CancellationModalProps) {
  console.log('CancellationModal rendered, isOpen:', isOpen);
  
  const navigation = useCancellationNavigation();
  const [currentStep, setCurrentStep] = useState<CancellationStep>(initialStep);
  const [currentFlow, setCurrentFlow] = useState<CancellationFlow | ''>(initialFlow as CancellationFlow);
  const [jobSurveyData, setJobSurveyData] = useState<JobSurveyData | null>(null);
  const [feedbackData, setFeedbackData] = useState<string>('');
  const [visaData, setVisaData] = useState<VisaData | null>(null);
  
  // Update step when initialStep prop changes (from URL)
  useEffect(() => {
    setCurrentStep(initialStep);
    setCurrentFlow(initialFlow as CancellationFlow);
  }, [initialStep, initialFlow]);
  
  const handleJobFoundClick = () => {
    navigation.navigateToJobFoundSurvey();
  };
  
  const handleBackToInitial = () => {
    navigation.navigateToStep('initial');
    setJobSurveyData(null);
  };
  
  const handleBackToJobFound = () => {
    navigation.navigateToJobFoundSurvey();
  };
  
  const handleJobFoundContinue = async (surveyData: JobSurveyData) => {
    console.log('Job found survey data:', surveyData);
    setJobSurveyData(surveyData);
    
    // Save survey data to database
    try {
      await saveJobSurveyData('550e8400-e29b-41d4-a716-446655440000', surveyData);
      console.log('Job survey data saved to database');
    } catch (error) {
      console.error('Error saving job survey data:', error);
    }
    
    navigation.navigateToJobFoundFeedback();
  };
  
  const handleFeedbackContinue = (feedback: string) => {
    console.log('Feedback submitted:', feedback);
    console.log('Job survey data:', jobSurveyData);
    setFeedbackData(feedback);
    navigation.navigateToJobFoundVisa();
  };

  const handleVisaComplete = async (visaData: VisaData) => {
    console.log('Visa data submitted:', visaData);
    console.log('Complete job found flow data:', {
      survey: jobSurveyData,
      feedback: feedbackData,
      visa: visaData
    });
    
    // Save job found completion data to database
    try {
      await saveJobFoundCompletion('550e8400-e29b-41d4-a716-446655440000', {
        survey: jobSurveyData,
        feedback: feedbackData,
        visa: visaData
      });
      console.log('Job found completion data saved to database');
    } catch (error) {
      console.error('Error saving job found completion data:', error);
    }
    
    setVisaData(visaData);
    navigation.navigateToSuccess();
  };

  const handleFinish = () => {
    console.log('Job found flow completed');
    navigation.navigateToProfile();
  };

  const handleStillLookingBackToJobs = () => {
    navigation.navigateToProfile();
  };
  
  const handleStillLookingClick = () => {
    navigation.navigateToStillLookingOffer();
  };

  const handleOfferAccept = async () => {
    console.log('User accepted $10.00 off offer');
    // Get A/B variant from database
    try {
      const variant = await getABVariant('550e8400-e29b-41d4-a716-446655440000');
      console.log('Accepted variant:', variant);
      setStillLookingVariant(variant);
      navigation.navigateToStillLookingAccepted();
    } catch (error) {
      console.error('Error getting A/B variant:', error);
      // Fallback to default variant
      navigation.navigateToStillLookingAccepted();
    }
  };

  const handleOfferReject = () => {
    console.log('User rejected offer');
    navigation.navigateToStillLookingUsage();
  };

  const handleUsageContinue = async (answers: UsageAnswers) => {
    console.log('Usage answers:', answers);
    
    // Save usage survey data to database
    try {
      await saveUsageSurveyData('550e8400-e29b-41d4-a716-446655440000', answers);
      console.log('Usage survey data saved to database');
    } catch (error) {
      console.error('Error saving usage survey data:', error);
    }
    
    navigation.navigateToStillLookingFinal();
  };

  const handleReasonsComplete = async (payload: ReasonPayload) => {
    console.log('Reasons final payload:', payload);
    
    // Save final cancellation data to database
    try {
      await saveCancellationData('550e8400-e29b-41d4-a716-446655440000', payload, false);
      console.log('Cancellation data saved to database');
    } catch (error) {
      console.error('Error saving cancellation data:', error);
    }
    
    navigation.navigateToStillLookingSuccess();
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          {currentStep !== 'initial' && currentStep !== 'success' && currentStep !== 'still-looking-success' && (
            <button
              onClick={currentStep === 'job-found-feedback' ? handleBackToJobFound : handleBackToInitial}
              className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
            >
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
          )}
          <h2 className="text-xl font-semibold text-gray-900">
            {currentStep === 'success' || currentStep === 'still-looking-success' ? 'Subscription Cancelled' : 'Subscription Cancellation'}
          </h2>
        </div>
        <div className="flex items-center space-x-4">
          {currentStep === 'job-found-survey' && (
            <span className="text-sm text-gray-500">Step 1 of 3</span>
          )}
          {currentStep === 'still-looking-offer' && (
            <span className="text-sm text-gray-500">Step 1 of 3</span>
          )}
          {currentStep === 'still-looking-usage' && (
            <span className="text-sm text-gray-500">Step 2 of 3</span>
          )}
          {currentStep === 'still-looking-final' && (
            <span className="text-sm text-gray-500">Step 3 of 3</span>
          )}
          {currentStep === 'job-found-feedback' && (
            <span className="text-sm text-gray-500">Step 2 of 3</span>
          )}
          {currentStep === 'job-found-visa' && (
            <span className="text-sm text-gray-500">Step 3 of 3</span>
          )}
          {currentStep === 'success' && (
            <span className="text-sm text-gray-500">Completed</span>
          )}
          {currentStep === 'still-looking-success' && (
            <span className="text-sm text-gray-500">Completed</span>
          )}
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      {currentStep === 'initial' ? (
        <div className="flex flex-col lg:flex-row">
          {/* Left Section - Text and Buttons */}
          <div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
            <div className="space-y-6">
              {/* Greeting */}
              <div>
                <p className="text-lg font-medium text-gray-900">Hey mate,</p>
                <p className="text-lg font-medium text-gray-900">Quick one before you go.</p>
              </div>

              {/* Main Question */}
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 italic">
                  Have you found a job yet?
                </h3>
              </div>

              {/* Supporting Text */}
              <div>
                <p className="text-gray-600 leading-relaxed">
                  Whatever your answer, we just want to help you take the next step. 
                  With visa support, or by hearing how we can do better.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-4 pt-4">
                <Button 
                  onClick={handleJobFoundClick}
                  variant="primary"
                  className="w-full"
                >
                  Yes, I've found a job
                </Button>
                
                <Button 
                  onClick={handleStillLookingClick}
                  variant="primary"
                  className="w-full"
                >
                  Not yet - I'm still looking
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
      ) : currentStep === 'job-found-survey' ? (
        <JobFoundFlow 
          onBack={handleBackToInitial}
          onContinue={handleJobFoundContinue}
        />
      ) : currentStep === 'job-found-feedback' ? (
        <FeedbackStep
          onBack={handleBackToJobFound}
          onContinue={handleFeedbackContinue}
        />
      ) : currentStep === 'job-found-visa' ? (
        <VisaSupportStep
          onBack={handleBackToJobFound}
          onComplete={handleVisaComplete}
          foundWithMigrateMate={jobSurveyData?.foundWithMigrateMate === 'yes'}
        />
      ) : currentStep === 'success' ? (
        <JobFoundSuccessStep
          onFinish={handleFinish}
          needsVisaHelp={visaData?.hasCompanyLawyer === 'no'}
        />
      ) : currentStep === 'still-looking-offer' ? (
        <StillLookingOfferStep
          onAcceptOffer={handleOfferAccept}
          onRejectOffer={handleOfferReject}
          originalPrice={2500} // $25.00
          discountedPrice={1500} // $15.00 (Variant B: $10 off)
        />
      ) : currentStep === 'still-looking-accepted' ? (
        assignDeterministicVariant('user-1', 'still-looking-accepted') === 'A' ? (
          <StillLookingAcceptedA onFinish={handleFinish} />
        ) : (
          <StillLookingAcceptedB onFinish={handleFinish} />
        )
      ) : currentStep === 'still-looking-usage' ? (
        <StillLookingUsageSurvey
          onBack={() => navigation.navigateToStillLookingOffer()}
          onContinue={handleUsageContinue}
          onTakeOffer={handleOfferAccept}
        />
      ) : currentStep === 'still-looking-final' ? (
        <StillLookingReasonsStep
          onBack={() => navigation.navigateToStillLookingUsage()}
          onComplete={handleReasonsComplete}
          onTakeOffer={handleOfferAccept}
        />
      ) : currentStep === 'still-looking-success' ? (
        <StillLookingSuccessStep
          onBackToJobs={handleStillLookingBackToJobs}
        />
      ) : null}
    </Modal>
  );
}
