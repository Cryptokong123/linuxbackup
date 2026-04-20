import { readFileSync } from 'fs';
import { join } from 'path';
import { TemplateType } from '@prisma/client';

interface TemplateData {
  BrokerName: string;
  FullName: string;
  Email: string;
  Address?: string;
  City?: string;
  State?: string;
  ZipCode?: string;
  Phone?: string;
  DateOfBirth?: string;
  Date: string;
}

export class TemplateService {
  private templates: Map<TemplateType, string> = new Map();

  constructor() {
    this.loadTemplates();
  }

  private loadTemplates() {
    const templatesDir = join(process.cwd(), 'lib', 'templates');
    
    try {
      this.templates.set(
        TemplateType.CCPA,
        readFileSync(join(templatesDir, 'ccpa.tmpl'), 'utf8')
      );
      this.templates.set(
        TemplateType.GDPR,
        readFileSync(join(templatesDir, 'gdpr.tmpl'), 'utf8')
      );
      this.templates.set(
        TemplateType.GENERIC,
        readFileSync(join(templatesDir, 'generic.tmpl'), 'utf8')
      );
    } catch (error) {
      console.error('Error loading templates:', error);
      throw new Error('Failed to load email templates');
    }
  }

  generateEmail(templateType: TemplateType, data: TemplateData): string {
    const template = this.templates.get(templateType);
    if (!template) {
      throw new Error(`Template not found for type: ${templateType}`);
    }

    // Simple template replacement (Go-style templates)
    let result = template;
    
    // Replace all template variables
    result = result.replace(/\{\{\.BrokerName\}\}/g, data.BrokerName);
    result = result.replace(/\{\{\.FullName\}\}/g, data.FullName);
    result = result.replace(/\{\{\.Email\}\}/g, data.Email);
    result = result.replace(/\{\{\.Date\}\}/g, data.Date);
    
    // Handle optional fields with conditional blocks
    if (data.Address) {
      result = result.replace(/\{\{- if \.Address\}\}\n- Address: \{\{\.Address\}\}\n\{\{- end\}\}/g, 
        `- Address: ${data.Address}`);
    } else {
      result = result.replace(/\{\{- if \.Address\}\}\n- Address: \{\{\.Address\}\}\n\{\{- end\}\}/g, '');
    }
    
    if (data.City) {
      result = result.replace(/\{\{- if \.City\}\}\n- City: \{\{\.City\}\}\n\{\{- end\}\}/g, 
        `- City: ${data.City}`);
    } else {
      result = result.replace(/\{\{- if \.City\}\}\n- City: \{\{\.City\}\}\n\{\{- end\}\}/g, '');
    }
    
    if (data.State) {
      result = result.replace(/\{\{- if \.State\}\}\n- State: \{\{\.State\}\}\n\{\{- end\}\}/g, 
        `- State: ${data.State}`);
    } else {
      result = result.replace(/\{\{- if \.State\}\}\n- State: \{\{\.State\}\}\n\{\{- end\}\}/g, '');
    }
    
    if (data.ZipCode) {
      result = result.replace(/\{\{- if \.ZipCode\}\}\n- ZIP Code: \{\{\.ZipCode\}\}\n\{\{- end\}\}/g, 
        `- ZIP Code: ${data.ZipCode}`);
    } else {
      result = result.replace(/\{\{- if \.ZipCode\}\}\n- ZIP Code: \{\{\.ZipCode\}\}\n\{\{- end\}\}/g, '');
    }
    
    if (data.Phone) {
      result = result.replace(/\{\{- if \.Phone\}\}\n- Phone: \{\{\.Phone\}\}\n\{\{- end\}\}/g, 
        `- Phone: ${data.Phone}`);
    } else {
      result = result.replace(/\{\{- if \.Phone\}\}\n- Phone: \{\{\.Phone\}\}\n\{\{- end\}\}/g, '');
    }
    
    if (data.DateOfBirth) {
      result = result.replace(/\{\{- if \.DateOfBirth\}\}\n- Date of Birth: \{\{\.DateOfBirth\}\}\n\{\{- end\}\}/g, 
        `- Date of Birth: ${data.DateOfBirth}`);
    } else {
      result = result.replace(/\{\{- if \.DateOfBirth\}\}\n- Date of Birth: \{\{\.DateOfBirth\}\}\n\{\{- end\}\}/g, '');
    }
    
    return result;
  }

  getSubject(templateType: TemplateType, fullName: string): string {
    switch (templateType) {
      case TemplateType.CCPA:
        return `CCPA Data Deletion Request - ${fullName}`;
      case TemplateType.GDPR:
        return `GDPR Right to Erasure Request - ${fullName}`;
      case TemplateType.GENERIC:
        return `Data Removal Request - ${fullName}`;
      default:
        return `Data Removal Request - ${fullName}`;
    }
  }
}

export const templateService = new TemplateService();
