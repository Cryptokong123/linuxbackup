import { prisma } from '../prisma';
import { Region, TemplateType } from '@prisma/client';
import { templateService } from './template-service';

export interface DataBroker {
  id: string;
  name: string;
  category: string;
  region: Region;
  contactEmail: string;
  removalUrl: string | null;
  templateType: TemplateType;
  eraserSourceId: string;
}

export class EraserAdapter {
  /**
   * Get all brokers from the database
   */
  async getAllBrokers(): Promise<DataBroker[]> {
    return await prisma.dataBroker.findMany();
  }

  /**
   * Get brokers filtered by region
   */
  async getBrokersByRegion(region: Region): Promise<DataBroker[]> {
    return await prisma.dataBroker.findMany({
      where: { region }
    });
  }

  /**
   * Get brokers filtered by category
   */
  async getBrokersByCategory(category: string): Promise<DataBroker[]> {
    return await prisma.dataBroker.findMany({
      where: { category }
    });
  }

  /**
   * Get a specific broker by ID
   */
  async getBrokerById(id: string): Promise<DataBroker | null> {
    return await prisma.dataBroker.findUnique({
      where: { id }
    });
  }

  /**
   * Get the appropriate email template for a broker
   */
  getTemplate(templateType: TemplateType): string {
    // This delegates to the template service
    // We just provide the interface here
    return templateType;
  }

  /**
   * Generate a personalized removal email
   */
  generateRemovalEmail(
    broker: DataBroker,
    profileData: {
      fullName: string;
      email: string;
      address?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      phone?: string;
      dateOfBirth?: string;
    }
  ): { subject: string; body: string } {
    const subject = templateService.getSubject(broker.templateType, profileData.fullName);
    const body = templateService.generateEmail(broker.templateType, {
      BrokerName: broker.name,
      FullName: profileData.fullName,
      Email: profileData.email,
      Address: profileData.address,
      City: profileData.city,
      State: profileData.state,
      ZipCode: profileData.zipCode,
      Phone: profileData.phone,
      DateOfBirth: profileData.dateOfBirth,
      Date: new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    });

    return { subject, body };
  }

  /**
   * Get broker statistics
   */
  async getBrokerStats(): Promise<{
    total: number;
    byRegion: Record<Region, number>;
    byCategory: Record<string, number>;
  }> {
    const total = await prisma.dataBroker.count();
    
    const byRegion = await prisma.dataBroker.groupBy({
      by: ['region'],
      _count: true
    });

    const byCategory = await prisma.dataBroker.groupBy({
      by: ['category'],
      _count: true
    });

    return {
      total,
      byRegion: Object.fromEntries(
        byRegion.map(r => [r.region, r._count])
      ) as Record<Region, number>,
      byCategory: Object.fromEntries(
        byCategory.map(c => [c.category, c._count])
      )
    };
  }
}

export const eraserAdapter = new EraserAdapter();
