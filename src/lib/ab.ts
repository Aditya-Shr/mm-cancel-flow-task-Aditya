'use client';

import { getABVariant } from './database';

// Function to generate a simple hash from a string
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

// Assigns a deterministic A/B variant based on user ID and a key
// Now uses database for persistence instead of localStorage
export async function assignDeterministicVariant(userId: string, key: string): Promise<'A' | 'B'> {
  try {
    // Use the database service to get/save the variant
    return await getABVariant(userId);
  } catch (error) {
    console.error('Error getting A/B variant from database, falling back to localStorage:', error);
    
    // Fallback to localStorage if database fails
    const localStorageKey = `ab_variant_${key}_${userId}`;
    let variant = localStorage.getItem(localStorageKey) as 'A' | 'B' | null;

    if (variant) {
      return variant;
    }

    // Generate a hash from the user ID and key
    const combinedId = `${userId}-${key}`;
    const hash = await sha256(combinedId);

    // Use the first character of the hash to determine the variant
    // For a 50/50 split, we can check if the first hex digit is even or odd
    const firstHexDigit = parseInt(hash.substring(0, 1), 16);

    if (firstHexDigit % 2 === 0) {
      variant = 'A';
    } else {
      variant = 'B';
    }

    localStorage.setItem(localStorageKey, variant);
    return variant;
  }
}
