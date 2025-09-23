interface HubSpotContact {
  email: string;
  auto_save_option?: string;
  auto_1_name?: string;
  auto_1_score?: number;
  auto_2_name?: string;
  auto_2_score?: number;
  auto_3_name?: string;
  auto_3_score?: number;
  auto_completion_date?: string;
  audit_request_quote?: string;
}

interface TaskResult {
  name: string;
  priorityIndex: number;
}

export class HubSpotService {
  private accessToken: string;
  private baseUrl = 'https://api.hubapi.com';

  constructor() {
    if (!process.env.HUBSPOT_ACCESS_TOKEN) {
      throw new Error('HUBSPOT_ACCESS_TOKEN environment variable is required');
    }
    this.accessToken = process.env.HUBSPOT_ACCESS_TOKEN;
  }

  async createOrUpdateContact(contactData: HubSpotContact): Promise<void> {
    try {
      // First, try to find existing contact by email
      const existingContact = await this.findContactByEmail(contactData.email);
      
      if (existingContact) {
        // Update existing contact
        await this.updateContact(existingContact.id, contactData);
        console.log(`Updated HubSpot contact: ${contactData.email}`);
      } else {
        // Create new contact
        await this.createContact(contactData);
        console.log(`Created HubSpot contact: ${contactData.email}`);
      }
    } catch (error) {
      console.error('HubSpot API error:', error);
      // Don't throw error to avoid breaking user experience
    }
  }

  private async findContactByEmail(email: string): Promise<{ id: string } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/crm/v3/objects/contacts/search`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filterGroups: [{
            filters: [{
              propertyName: 'email',
              operator: 'EQ',
              value: email
            }]
          }],
          properties: ['email']
        })
      });

      if (!response.ok) {
        throw new Error(`HubSpot API error: ${response.status}`);
      }

      const data = await response.json();
      return data.results.length > 0 ? { id: data.results[0].id } : null;
    } catch (error) {
      console.error('Error finding contact by email:', error);
      return null;
    }
  }

  private async createContact(contactData: HubSpotContact): Promise<void> {
    const properties = this.formatProperties(contactData);
    
    const response = await fetch(`${this.baseUrl}/crm/v3/objects/contacts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ properties })
    });

    if (!response.ok) {
      const errorData = await response.text();
      
      // Handle missing custom properties gracefully
      if (response.status === 400 && errorData.includes('PROPERTY_DOESNT_EXIST')) {
        console.warn('Some HubSpot custom properties do not exist in your portal. Contact created with basic properties only.');
        console.warn('Missing properties details:', errorData);
        
        // Retry with only basic properties
        await this.createContactWithBasicProperties(contactData);
        return;
      }
      
      throw new Error(`Failed to create contact: ${response.status} - ${errorData}`);
    }
  }

  private async updateContact(contactId: string, contactData: HubSpotContact): Promise<void> {
    const properties = this.formatProperties(contactData);
    
    const response = await fetch(`${this.baseUrl}/crm/v3/objects/contacts/${contactId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ properties })
    });

    if (!response.ok) {
      const errorData = await response.text();
      
      // Handle missing custom properties gracefully
      if (response.status === 400 && errorData.includes('PROPERTY_DOESNT_EXIST')) {
        console.warn('Some HubSpot custom properties do not exist in your portal. Contact updated with basic properties only.');
        console.warn('Missing properties details:', errorData);
        
        // Retry with only basic properties
        await this.updateContactWithBasicProperties(contactId, contactData);
        return;
      }
      
      throw new Error(`Failed to update contact: ${response.status} - ${errorData}`);
    }
  }

  private formatProperties(contactData: HubSpotContact): Record<string, string> {
    const properties: Record<string, string> = {
      email: contactData.email,
    };

    if (contactData.auto_save_option) {
      properties.auto_save_option = contactData.auto_save_option;
    }
    if (contactData.auto_1_name) {
      properties.auto_1_name = contactData.auto_1_name;
    }
    if (contactData.auto_1_score !== undefined) {
      properties.auto_1_score = contactData.auto_1_score.toString();
    }
    if (contactData.auto_2_name) {
      properties.auto_2_name = contactData.auto_2_name;
    }
    if (contactData.auto_2_score !== undefined) {
      properties.auto_2_score = contactData.auto_2_score.toString();
    }
    if (contactData.auto_3_name) {
      properties.auto_3_name = contactData.auto_3_name;
    }
    if (contactData.auto_3_score !== undefined) {
      properties.auto_3_score = contactData.auto_3_score.toString();
    }
    if (contactData.auto_completion_date) {
      properties.auto_completion_date = contactData.auto_completion_date;
    }
    if (contactData.audit_request_quote) {
      properties.audit_request_quote = contactData.audit_request_quote;
    }

    return properties;
  }

  // Fallback method to create contact with only basic properties
  private async createContactWithBasicProperties(contactData: HubSpotContact): Promise<void> {
    const basicProperties = {
      email: contactData.email,
    };
    
    const response = await fetch(`${this.baseUrl}/crm/v3/objects/contacts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ properties: basicProperties })
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Failed to create contact with basic properties: ${response.status} - ${errorData}`);
    }
  }

  // Fallback method to update contact with only basic properties
  private async updateContactWithBasicProperties(contactId: string, contactData: HubSpotContact): Promise<void> {
    const basicProperties = {
      email: contactData.email,
    };
    
    const response = await fetch(`${this.baseUrl}/crm/v3/objects/contacts/${contactId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ properties: basicProperties })
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Failed to update contact with basic properties: ${response.status} - ${errorData}`);
    }
  }

  // Helper method to extract top 3 tasks from audit results
  static extractTopTasks(tasks: any[], impactRatings: any, readinessRatings: any): TaskResult[] {
    const tasksWithScores = tasks.map(task => {
      // Calculate priority index (simplified version of the actual calculation)
      const impactScore = Object.values(impactRatings[task.id] || {}).reduce((sum: number, rating: any) => sum + rating, 0) / 6 * 20;
      const readinessScore = Object.values(readinessRatings[task.id] || {}).reduce((sum: number, rating: any) => sum + rating, 0) / 4 * 20;
      const priorityIndex = Math.round((impactScore + readinessScore) / 2);
      
      return {
        name: task.name,
        priorityIndex
      };
    });

    // Sort by priority index descending and take top 3
    return tasksWithScores
      .sort((a, b) => b.priorityIndex - a.priorityIndex)
      .slice(0, 3);
  }
}

export const hubspotService = new HubSpotService();