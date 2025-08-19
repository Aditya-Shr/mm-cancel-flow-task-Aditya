// src/lib/database.ts
// Database service functions for cancellation flow

import { supabase, supabaseAdmin } from './supabase'
import { JobSurveyData } from '../components/cancellation/JobFoundFlow'
import { UsageAnswers } from '../components/cancellation/StillLookingUsageSurvey'
import { ReasonPayload } from '../components/cancellation/StillLookingReasonsStep'
import { CSRFClient } from './csrf'

// Types for database operations
export interface CancellationData {
  user_id: string
  subscription_id: string
  downsell_variant: 'A' | 'B'
  reason?: string
  accepted_downsell: boolean
  job_survey_data?: JobSurveyData
  usage_survey_data?: UsageAnswers
  reason_data?: ReasonPayload
  flow_type: 'job-found' | 'still-looking'
}

export interface SubscriptionUpdate {
  subscription_id: string
  status: 'active' | 'pending_cancellation' | 'cancelled'
}

// Get user's subscription data
export async function getUserSubscription(userId: string) {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .single()

  if (error) {
    console.error('Error fetching subscription:', error)
    return null
  }

  return data
}

// Save A/B test variant assignment
export async function saveABVariant(userId: string, variant: 'A' | 'B', flowType: string) {
  try {
    const result = await apiCall('saveABVariant', { variant, flowType })
    return result.data
  } catch (error) {
    console.error('Error saving A/B variant:', error)
    return null
  }
}

// Save job found survey data
export async function saveJobSurveyData(userId: string, surveyData: JobSurveyData) {
  try {
    const result = await apiCall('saveJobSurvey', surveyData)
    return result.data
  } catch (error) {
    console.error('Error saving job survey data:', error)
    return null
  }
}

// Save usage survey data
export async function saveUsageSurveyData(userId: string, surveyData: UsageAnswers) {
  try {
    const result = await apiCall('saveUsageSurvey', surveyData)
    return result.data
  } catch (error) {
    console.error('Error saving usage survey data:', error)
    return null
  }
}

// Save final cancellation data
export async function saveCancellationData(userId: string, reasonData: ReasonPayload, acceptedDownsell: boolean = false) {
  try {
    const result = await apiCall('saveReasonData', { ...reasonData, acceptedDownsell })
    return result.data
  } catch (error) {
    console.error('Error saving cancellation data:', error)
    return null
  }
}

// Save job found completion data (for visa support flow)
export async function saveJobFoundCompletion(userId: string, visaData: any) {
  try {
    const result = await apiCall('saveVisaData', visaData)
    return result.data
  } catch (error) {
    console.error('Error saving job found completion data:', error)
    return null
  }
}

// Get A/B variant for a user (deterministic)
export async function getABVariant(userId: string): Promise<'A' | 'B'> {
  // Check if variant already exists in database
  const { data: existing } = await supabase
    .from('cancellations')
    .select('downsell_variant')
    .eq('user_id', userId)
    .single()

  if (existing?.downsell_variant) {
    return existing.downsell_variant as 'A' | 'B'
  }

  // Generate deterministic variant based on user ID
  const hash = await sha256(userId)
  const variant = parseInt(hash.substring(0, 1), 16) % 2 === 0 ? 'A' : 'B'

  // Save the variant to database
  await saveABVariant(userId, variant, 'still-looking')

  return variant
}

// Calculate discounted price for Variant B
export function calculateDiscountedPrice(originalPrice: number): number {
  // Variant B offers $10 off
  const discount = 1000 // $10.00 in cents
  return Math.max(originalPrice - discount, 0)
}

// Helper function to generate SHA-256 hash
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message)
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  return hashHex
}

// API call helper with CSRF protection
async function apiCall(action: string, data: any) {
  const csrfToken = await CSRFClient.getToken()
  
  const response = await fetch('/api/cancellation', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-csrf-token': csrfToken
    },
    body: JSON.stringify({ action, data })
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || 'API call failed')
  }

  return response.json()
}
