import { useRouter } from 'next/navigation';

export type CancellationStep =
  | 'initial'
  | 'job-found-survey'
  | 'job-found-feedback'
  | 'job-found-visa'
  | 'still-looking-offer'
  | 'still-looking-usage'
  | 'still-looking-accepted'
  | 'still-looking-reason'
  | 'still-looking-final'
  | 'success'
  | 'still-looking-success';

export type CancellationFlow = 'job-found' | 'still-looking';

export function useCancellationNavigation() {
  const router = useRouter();

  const navigateToStep = (step: CancellationStep, flow?: CancellationFlow) => {
    const params = new URLSearchParams();
    params.set('step', step);
    if (flow) {
      params.set('flow', flow);
    }
    
    const url = `/cancel?${params.toString()}`;
    router.push(url);
  };

  const navigateToJobFoundSurvey = () => {
    navigateToStep('job-found-survey', 'job-found');
  };

  const navigateToJobFoundFeedback = () => {
    navigateToStep('job-found-feedback', 'job-found');
  };

  const navigateToJobFoundVisa = () => {
    navigateToStep('job-found-visa', 'job-found');
  };

  const navigateToStillLookingOffer = () => {
    navigateToStep('still-looking-offer', 'still-looking');
  };

  const navigateToStillLookingUsage = () => {
    navigateToStep('still-looking-usage', 'still-looking');
  };

  const navigateToStillLookingAccepted = () => {
    navigateToStep('still-looking-accepted', 'still-looking');
  };

  const navigateToStillLookingReason = () => {
    navigateToStep('still-looking-reason', 'still-looking');
  };

  const navigateToStillLookingFinal = () => {
    navigateToStep('still-looking-final', 'still-looking');
  };

  const navigateToSuccess = () => {
    navigateToStep('success');
  };

  const navigateToStillLookingSuccess = () => {
    navigateToStep('still-looking-success', 'still-looking');
  };

  const navigateBack = () => {
    router.back();
  };

  const navigateToProfile = () => {
    router.push('/');
  };

  return {
    navigateToStep,
    navigateToJobFoundSurvey,
    navigateToJobFoundFeedback,
    navigateToJobFoundVisa,
    navigateToStillLookingOffer,
    navigateToStillLookingUsage,
    navigateToStillLookingAccepted,
    navigateToStillLookingReason,
    navigateToStillLookingFinal,
    navigateToSuccess,
    navigateToStillLookingSuccess,
    navigateBack,
    navigateToProfile,
  };
}

export function getStepFromUrl(step: string): CancellationStep {
  const validSteps: CancellationStep[] = [
    'initial',
    'job-found-survey',
    'job-found-feedback', 
    'job-found-visa',
    'still-looking-offer',
    'still-looking-usage',
    'still-looking-accepted',
    'still-looking-reason',
    'still-looking-final',
    'success',
    'still-looking-success'
  ];
  
  return validSteps.includes(step as CancellationStep) 
    ? (step as CancellationStep) 
    : 'initial';
}

export function getFlowFromUrl(flow: string): CancellationFlow | '' {
  const validFlows: CancellationFlow[] = ['job-found', 'still-looking'];
  return validFlows.includes(flow as CancellationFlow) 
    ? (flow as CancellationFlow) 
    : '';
}
