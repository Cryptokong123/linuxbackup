import { ResponseCategory } from '@prisma/client';

/**
 * EmailParserService - Parse broker response emails
 * 
 * Analyzes email content to:
 * 1. Categorize response type
 * 2. Extract action items
 * 3. Detect confirmation/rejection
 */

export interface ParsedEmail {
  category: ResponseCategory;
  actions: Array<{
    type: 'confirmation_link' | 'web_form' | 'id_verification' | 'manual_action';
    description: string;
    url?: string;
  }>;
  confidence: number; // 0-1
}

export class EmailParserService {
  /**
   * Parse broker response email
   */
  parseResponse(emailBody: string, subject: string): ParsedEmail {
    const body = emailBody.toLowerCase();
    const subjectLower = subject.toLowerCase();
    const combined = `${subjectLower} ${body}`;
    
    // Detection patterns with confidence scores
    const patterns = {
      auto_removed: {
        keywords: [
          'removed', 'deleted', 'erasure complete', 'successfully removed',
          'no longer in our system', 'data has been deleted',
          'removal complete', 'request processed', 'information deleted'
        ],
        confidence: 0.9,
      },
      confirmation_link: {
        keywords: [
          'please confirm', 'click here to confirm', 'verify your request',
          'confirm your identity', 'click the link below'
        ],
        confidence: 0.85,
      },
      requires_id: {
        keywords: [
          'government id', 'photo id', 'driver license', 'drivers license',
          'passport', 'identity verification', 'proof of identity',
          'government-issued id', 'state id'
        ],
        confidence: 0.9,
      },
      requires_form: {
        keywords: [
          'fill out', 'complete the form', 'submit request',
          'online form', 'web form', 'complete our form'
        ],
        confidence: 0.85,
      },
      rejected: {
        keywords: [
          'cannot process', 'unable to verify', 'denied', 'rejected',
          'no record found', 'not in our database', 'cannot locate',
          'unable to find', 'no information found'
        ],
        confidence: 0.9,
      },
      no_data_found: {
        keywords: [
          'no record', 'no data', 'no information', 'not found',
          'no match', 'no results', 'nothing to remove'
        ],
        confidence: 0.85,
      },
    };
    
    // Score each category
    const scores: Record<string, number> = {};
    
    for (const [category, pattern] of Object.entries(patterns)) {
      let matchCount = 0;
      for (const keyword of pattern.keywords) {
        if (combined.includes(keyword)) {
          matchCount++;
        }
      }
      
      if (matchCount > 0) {
        scores[category] = (matchCount / pattern.keywords.length) * pattern.confidence;
      }
    }
    
    // Determine category (highest score)
    let category: ResponseCategory = 'needs_action';
    let maxScore = 0;
    
    for (const [cat, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        category = cat as ResponseCategory;
      }
    }
    
    // If no strong match, default to needs_action
    if (maxScore < 0.3) {
      category = 'needs_action';
    }
    
    // Extract actions
    const actions = this.extractActions(emailBody, category);
    
    return {
      category,
      actions,
      confidence: maxScore,
    };
  }
  
  /**
   * Extract actionable items from email
   */
  private extractActions(
    body: string,
    category: ResponseCategory
  ): ParsedEmail['actions'] {
    const actions: ParsedEmail['actions'] = [];
    
    // Extract URLs
    const urlRegex = /https?:\/\/[^\s<>"]+/gi;
    const urls = body.match(urlRegex) || [];
    
    // Clean URLs (remove trailing punctuation)
    const cleanUrls = urls.map(url => 
      url.replace(/[.,;:!?)\]}>]+$/, '')
    );
    
    switch (category) {
      case 'confirmation_link':
        if (cleanUrls.length > 0) {
          actions.push({
            type: 'confirmation_link',
            description: 'Click the confirmation link in the email',
            url: cleanUrls[0],
          });
        }
        break;
        
      case 'requires_form':
        if (cleanUrls.length > 0) {
          actions.push({
            type: 'web_form',
            description: 'Complete the online removal form',
            url: cleanUrls[0],
          });
        } else {
          actions.push({
            type: 'manual_action',
            description: 'Complete the removal form as instructed in the email',
          });
        }
        break;
        
      case 'requires_id':
        actions.push({
          type: 'id_verification',
          description: 'Upload government-issued ID as requested',
        });
        if (cleanUrls.length > 0) {
          actions[0].url = cleanUrls[0];
        }
        break;
        
      case 'needs_action':
        if (cleanUrls.length > 0) {
          actions.push({
            type: 'manual_action',
            description: 'Review the email and take the requested action',
            url: cleanUrls[0],
          });
        } else {
          actions.push({
            type: 'manual_action',
            description: 'Review the email and respond as needed',
          });
        }
        break;
    }
    
    return actions;
  }
  
  /**
   * Extract broker domain from email address
   */
  extractBrokerDomain(emailAddress: string): string {
    const match = emailAddress.match(/@([^>]+)/);
    return match ? match[1].toLowerCase().trim() : '';
  }
  
  /**
   * Check if email is likely from a broker
   */
  isLikelyBrokerEmail(fromAddress: string, subject: string): boolean {
    const from = fromAddress.toLowerCase();
    const subj = subject.toLowerCase();
    
    // Common broker/automated response indicators
    const brokerIndicators = [
      'privacy', 'data', 'removal', 'opt-out', 'optout',
      'unsubscribe', 'compliance', 'legal', 'support',
      'noreply', 'no-reply', 'donotreply'
    ];
    
    // Check if from address or subject contains indicators
    for (const indicator of brokerIndicators) {
      if (from.includes(indicator) || subj.includes(indicator)) {
        return true;
      }
    }
    
    // Check for common automated response patterns
    if (subj.includes('re:') || subj.includes('fwd:')) {
      return true;
    }
    
    return false;
  }
}

// Singleton instance
export const emailParserService = new EmailParserService();
