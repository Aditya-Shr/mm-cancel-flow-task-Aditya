'use client';

import { useSearchParams } from 'next/navigation';
import { assignDeterministicVariant, Variant } from '../../lib/ab';
import CancellationModal from '../../components/cancellation/CancellationModal';
import { JobSurveyData } from '../../components/cancellation/JobFoundFlow';

export default function CancelPage() {
  const searchParams = useSearchParams();
  const step = searchParams.get('step') || 'initial';
  const flow = searchParams.get('flow') || '';
  const userId = '550e8400-e29b-41d4-a716-446655440000'; // mock user id; replace with real user when auth is added

  const handleJobFound = (surveyData: JobSurveyData) => {
    console.log('User found a job - survey data:', surveyData);
    // TODO: Navigate to next step in job found flow
  };

  const handleStillLooking = () => {
    console.log('User still looking - navigate to still looking flow');
    // TODO: Navigate to still looking flow
  };

  const handleClose = () => {
    // Navigate back to profile page
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <CancellationModal
        isOpen={true}
        onClose={handleClose}
        onJobFound={handleJobFound}
        onStillLooking={handleStillLooking}
        initialStep={step as any}
        initialFlow={flow}

      />
    </div>
  );
}
