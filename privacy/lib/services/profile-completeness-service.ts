/**
 * ProfileCompletenessService - Calculate profile completeness score
 * 
 * More complete profiles get better results from data brokers.
 * Score is weighted based on importance of each field.
 */

export interface ProfileData {
  // Basic Info
  firstName?: string;
  middleName?: string;
  lastName?: string;
  dateOfBirth?: string;
  
  // Contact
  email?: string;
  phoneNumbers?: Array<{
    number: string;
    countryCode: string;
    type: 'mobile' | 'home' | 'work';
  }>;
  
  // Current Address
  currentAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  
  // Previous Addresses
  previousAddresses?: Array<{
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    dateFrom: string;
    dateTo: string;
  }>;
  
  // Previous Names
  previousNames?: Array<{
    firstName: string;
    middleName?: string;
    lastName: string;
    type: 'maiden' | 'alias' | 'legal';
    dateFrom: string;
    dateTo?: string;
  }>;
  
  // Optional IDs (highly sensitive)
  nationalIds?: Array<{
    type: 'SSN' | 'NIN' | 'SIN' | 'TFN' | 'other';
    number: string;
    country: string;
  }>;
  
  passportNumber?: string;
  driverLicenseNumber?: string;
  driverLicenseState?: string;
}

export class ProfileCompletenessService {
  /**
   * Calculate profile completeness score (0-100)
   * Weighted based on field importance
   */
  calculateScore(profile: ProfileData): number {
    const weights = {
      // Required fields (60% total)
      firstName: 10,
      lastName: 10,
      dateOfBirth: 10,
      email: 10,
      currentAddress: 20,
      
      // Optional but helpful (40% total)
      middleName: 5,
      phoneNumbers: 10,
      previousAddresses: 10,
      previousNames: 5,
      nationalIds: 10,
    };
    
    let score = 0;
    
    // Basic info
    if (profile.firstName?.trim()) score += weights.firstName;
    if (profile.lastName?.trim()) score += weights.lastName;
    if (profile.middleName?.trim()) score += weights.middleName;
    if (profile.dateOfBirth) score += weights.dateOfBirth;
    if (profile.email?.trim()) score += weights.email;
    
    // Current address (all fields required for full points)
    if (profile.currentAddress) {
      const addr = profile.currentAddress;
      if (addr.street && addr.city && addr.state && addr.zipCode && addr.country) {
        score += weights.currentAddress;
      } else {
        // Partial credit
        score += weights.currentAddress * 0.5;
      }
    }
    
    // Phone numbers
    if (profile.phoneNumbers && profile.phoneNumbers.length > 0) {
      score += weights.phoneNumbers;
    }
    
    // Previous addresses
    if (profile.previousAddresses && profile.previousAddresses.length > 0) {
      score += weights.previousAddresses;
    }
    
    // Previous names
    if (profile.previousNames && profile.previousNames.length > 0) {
      score += weights.previousNames;
    }
    
    // National IDs (optional but valuable)
    if (profile.nationalIds && profile.nationalIds.length > 0) {
      score += weights.nationalIds;
    } else if (profile.passportNumber || profile.driverLicenseNumber) {
      // Partial credit for other IDs
      score += weights.nationalIds * 0.5;
    }
    
    return Math.min(Math.round(score), 100);
  }
  
  /**
   * Get list of missing required fields
   */
  getMissingRequiredFields(profile: ProfileData): string[] {
    const missing: string[] = [];
    
    if (!profile.firstName?.trim()) missing.push('First Name');
    if (!profile.lastName?.trim()) missing.push('Last Name');
    if (!profile.dateOfBirth) missing.push('Date of Birth');
    if (!profile.email?.trim()) missing.push('Email Address');
    
    if (!profile.currentAddress) {
      missing.push('Current Address');
    } else {
      const addr = profile.currentAddress;
      if (!addr.street) missing.push('Street Address');
      if (!addr.city) missing.push('City');
      if (!addr.state) missing.push('State/Province');
      if (!addr.zipCode) missing.push('Postal Code');
      if (!addr.country) missing.push('Country');
    }
    
    return missing;
  }
  
  /**
   * Get suggestions for improving profile completeness
   */
  getSuggestions(profile: ProfileData): string[] {
    const suggestions: string[] = [];
    
    if (!profile.middleName) {
      suggestions.push('Add middle name if you have one');
    }
    
    if (!profile.phoneNumbers || profile.phoneNumbers.length === 0) {
      suggestions.push('Add phone number(s) for better broker matching');
    }
    
    if (!profile.previousAddresses || profile.previousAddresses.length === 0) {
      suggestions.push('Add previous addresses where brokers might have old data');
    }
    
    if (!profile.previousNames || profile.previousNames.length === 0) {
      suggestions.push('Add previous names (maiden name, aliases) if applicable');
    }
    
    if (!profile.nationalIds || profile.nationalIds.length === 0) {
      if (!profile.passportNumber && !profile.driverLicenseNumber) {
        suggestions.push('Consider adding ID numbers for more accurate removal requests (optional)');
      }
    }
    
    return suggestions;
  }
  
  /**
   * Check if profile meets minimum requirements
   */
  meetsMinimumRequirements(profile: ProfileData): boolean {
    return (
      !!profile.firstName?.trim() &&
      !!profile.lastName?.trim() &&
      !!profile.dateOfBirth &&
      !!profile.email?.trim() &&
      !!profile.currentAddress?.street &&
      !!profile.currentAddress?.city &&
      !!profile.currentAddress?.state &&
      !!profile.currentAddress?.zipCode &&
      !!profile.currentAddress?.country
    );
  }
}

// Singleton instance
export const profileCompletenessService = new ProfileCompletenessService();
