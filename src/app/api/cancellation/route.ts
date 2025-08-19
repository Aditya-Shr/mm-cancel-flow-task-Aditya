import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { CSRFProtection } from '../../../lib/csrf'

// Initialize Supabase client for server-side operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Validation schemas
const JobSurveySchema = z.object({
  foundWithMigrateMate: z.boolean(),
  rolesApplied: z.enum(['0', '1-5', '6-20', '20+']),
  companiesEmailed: z.enum(['0', '1-5', '6-20', '20+']),
  companiesInterviewed: z.enum(['0', '1-2', '3-5', '5+'])
})

const FeedbackSchema = z.object({
  feedback: z.string().min(25, 'Feedback must be at least 25 characters').max(1000, 'Feedback too long')
})

const VisaDataSchema = z.object({
  companyProvidesLawyer: z.boolean(),
  visaType: z.string().min(1, 'Visa type is required').max(100, 'Visa type too long')
})

const UsageSurveySchema = z.object({
  rolesApplied: z.enum(['0', '1-5', '6-20', '20+']),
  companiesEmailed: z.enum(['0', '1-5', '6-20', '20+']),
  companiesInterviewed: z.enum(['0', '1-2', '3-5', '5+'])
})

const ReasonDataSchema = z.object({
  reason: z.enum(['too_expensive', 'platform_not_helpful', 'not_enough_jobs', 'decided_not_to_move', 'other']),
  followUpAnswer: z.string().min(25, 'Follow-up answer must be at least 25 characters').max(1000, 'Follow-up answer too long')
})

// Rate limiting (simple in-memory store - in production use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

function checkRateLimit(userId: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute
  const maxRequests = 10 // 10 requests per minute

  const userData = rateLimitStore.get(userId)
  
  if (!userData || now > userData.resetTime) {
    rateLimitStore.set(userId, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (userData.count >= maxRequests) {
    return false
  }

  userData.count++
  return true
}

// Input sanitization function
function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const userId = '550e8400-e29b-41d4-a716-446655440000' // Hardcoded for now
    if (!checkRateLimit(userId)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }

    // CSRF Protection (with development fallback)
    const csrfToken = request.headers.get('x-csrf-token')
    if (!csrfToken) {
      return NextResponse.json(
        { error: 'CSRF token missing' },
        { status: 403 }
      )
    }

    // Validate CSRF token
    if (!CSRFProtection.validateToken(csrfToken, userId)) {
      // In development, log the error but continue (for debugging)
      if (process.env.NODE_ENV === 'development') {
        console.warn('CSRF validation failed, but continuing in development mode')
      } else {
        return NextResponse.json(
          { error: 'Invalid CSRF token' },
          { status: 403 }
        )
      }
    }

    const body = await request.json()
    const { action, data } = body

    // Validate action
    if (!action || typeof action !== 'string') {
      return NextResponse.json(
        { error: 'Invalid action specified' },
        { status: 400 }
      )
    }

    // Route to appropriate handler based on action
    switch (action) {
      case 'saveJobSurvey':
        return await handleJobSurvey(data)
      case 'saveFeedback':
        return await handleFeedback(data)
      case 'saveVisaData':
        return await handleVisaData(data)
      case 'saveUsageSurvey':
        return await handleUsageSurvey(data)
      case 'saveReasonData':
        return await handleReasonData(data)
      case 'saveABVariant':
        return await handleABVariant(data)
      default:
        return NextResponse.json(
          { error: 'Unknown action' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function handleJobSurvey(data: any) {
  try {
    // Validate input
    const validatedData = JobSurveySchema.parse(data);

    // Get user's subscription
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', '550e8400-e29b-41d4-a716-446655440000')
      .eq('status', 'active')
      .single();

    if (subError || !subscription) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 404 }
      );
    }

    // Upsert cancellation record
    const { data: upsertedRecord, error: upsertError } = await supabase
      .from('cancellations')
      .upsert(
        {
          user_id: '550e8400-e29b-41d4-a716-446655440000',
          subscription_id: subscription.id,
          flow_type: 'job-found',
          job_survey_data: validatedData,
        },
        { onConflict: 'user_id' }
      )
      .select()
      .single();

    if (upsertError) {
      console.error('Upsert Error:', upsertError);
      return NextResponse.json(
        { error: 'Failed to save job survey data' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: upsertedRecord });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Handler Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function handleFeedback(data: any) {
  try {
    const validatedData = FeedbackSchema.parse(data)
    const sanitizedFeedback = sanitizeInput(validatedData.feedback)

    const { data: updatedRecord, error } = await supabase
      .from('cancellations')
      .update({
        reason_data: { feedback: sanitizedFeedback }
      })
      .eq('user_id', '550e8400-e29b-41d4-a716-446655440000')
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: 'Failed to save feedback' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, data: updatedRecord })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }
    throw error
  }
}

async function handleVisaData(data: any) {
  try {
    const validatedData = VisaDataSchema.parse(data)
    const sanitizedVisaType = sanitizeInput(validatedData.visaType)

    // Get user's subscription
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', '550e8400-e29b-41d4-a716-446655440000')
      .eq('status', 'active')
      .single()

    if (subError || !subscription) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 404 }
      )
    }

    // Update cancellation record
    const { data: updatedRecord, error } = await supabase
      .from('cancellations')
      .update({
        subscription_id: subscription.id,
        reason: 'job_found',
        accepted_downsell: false,
        reason_data: {
          visaData: {
            companyProvidesLawyer: validatedData.companyProvidesLawyer,
            visaType: sanitizedVisaType
          }
        }
      })
      .eq('user_id', '550e8400-e29b-41d4-a716-446655440000')
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: 'Failed to save visa data' },
        { status: 500 }
      )
    }

    // Update subscription status
    await supabase
      .from('subscriptions')
      .update({ status: 'pending_cancellation' })
      .eq('id', subscription.id)

    return NextResponse.json({ success: true, data: updatedRecord })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }
    throw error
  }
}

async function handleUsageSurvey(data: any) {
  try {
    const validatedData = UsageSurveySchema.parse(data)

    const { data: updatedRecord, error } = await supabase
      .from('cancellations')
      .update({
        usage_survey_data: validatedData
      })
      .eq('user_id', '550e8400-e29b-41d4-a716-446655440000')
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: 'Failed to save usage survey' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, data: updatedRecord })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }
    throw error
  }
}

async function handleReasonData(data: any) {
  try {
    const validatedData = ReasonDataSchema.parse(data)
    const sanitizedFollowUp = sanitizeInput(validatedData.followUpAnswer)

    // Get user's subscription
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', '550e8400-e29b-41d4-a716-446655440000')
      .eq('status', 'active')
      .single()

    if (subError || !subscription) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 404 }
      )
    }

    // Update cancellation record
    const { data: updatedRecord, error } = await supabase
      .from('cancellations')
      .update({
        subscription_id: subscription.id,
        reason: validatedData.reason,
        accepted_downsell: false,
        reason_data: {
          reason: validatedData.reason,
          followUpAnswer: sanitizedFollowUp
        }
      })
      .eq('user_id', '550e8400-e29b-41d4-a716-446655440000')
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: 'Failed to save reason data' },
        { status: 500 }
      )
    }

    // Update subscription status
    await supabase
      .from('subscriptions')
      .update({ status: 'pending_cancellation' })
      .eq('id', subscription.id)

    return NextResponse.json({ success: true, data: updatedRecord })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }
    throw error
  }
}

async function handleABVariant(data: any) {
  try {
    const { variant, flowType } = data;

    if (!variant || !['A', 'B'].includes(variant)) {
      return NextResponse.json(
        { error: 'Invalid variant specified' },
        { status: 400 }
      );
    }

    if (!flowType || !['job-found', 'still-looking'].includes(flowType)) {
      return NextResponse.json(
        { error: 'Invalid flow type specified' },
        { status: 400 }
      );
    }

    // Get user's subscription
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', '550e8400-e29b-41d4-a716-446655440000')
      .eq('status', 'active')
      .single();

    if (subError || !subscription) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 404 }
      );
    }

    // Upsert cancellation record
    const { data: record, error } = await supabase
      .from('cancellations')
      .upsert(
        {
          user_id: '550e8400-e29b-41d4-a716-446655440000',
          subscription_id: subscription.id,
          downsell_variant: variant,
          accepted_downsell: false,
          flow_type: flowType,
        },
        { onConflict: 'user_id' }
      )
      .select()
      .single();

    if (error) {
      console.error('Upsert Error:', error);
      return NextResponse.json(
        { error: 'Failed to save A/B variant' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: record });
  } catch (error) {
    console.error('Handler Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
