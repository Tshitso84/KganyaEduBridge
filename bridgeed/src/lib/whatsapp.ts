interface WhatsAppMessage {
  to: string;
  type: 'template' | 'interactive';
  template?: {
    name: string;
    language: { code: string };
    components: Array<{
      type: string;
      parameters: Array<{ type: string; text: string }>;
    }>;
  };
  interactive?: {
    type: string;
    body: { text: string };
    action: { buttons: Array<{ id: string; text: string }> };
  };
}

interface WhatsAppServiceConfig {
  phoneNumberId: string;
  accessToken: string;
  businessId: string;
}

class WhatsAppService {
  private config: WhatsAppServiceConfig | null = null;
  private baseUrl = 'https://graph.facebook.com/v18.0';

  initialize(config: WhatsAppServiceConfig) {
    this.config = config;
  }

  async sendMessage(message: WhatsAppMessage): Promise<{ messageId: string }> {
    if (!this.config) {
      throw new Error('WhatsApp service not initialized');
    }

    const url = `${this.baseUrl}/${this.config.phoneNumberId}/messages`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: message.to,
        ...(message.type === 'template' 
          ? { type: 'template', template: message.template }
          : { type: 'interactive', interactive: message.interactive }
        )
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`WhatsApp API error: ${JSON.stringify(error)}`);
    }

    return response.json();
  }

  async sendSessionReminder(to: string, subject: string, date: string, time: string) {
    return this.sendMessage({
      to,
      type: 'template',
      template: {
        name: 'session_reminder',
        language: { code: 'en_US' },
        components: [
          {
            type: 'body',
            parameters: [
              { type: 'text', text: subject },
              { type: 'text', text: `${date} at ${time}` }
            ]
          }
        ]
      }
    });
  }

  async sendSessionConfirmation(to: string, subject: string, date: string, time: string) {
    return this.sendMessage({
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: `Your ${subject} session is confirmed for ${date} at ${time}. Will you be attending?` },
        action: {
          buttons: [
            { id: 'confirm_session', text: 'Confirm' },
            { id: 'decline_session', text: 'Decline' }
          ]
        }
      }
    });
  }

  async sendSessionCompleted(to: string, subject: string, hours: number) {
    return this.sendMessage({
      to,
      type: 'template',
      template: {
        name: 'session_completed',
        language: { code: 'en_US' },
        components: [
          {
            type: 'body',
            parameters: [
              { type: 'text', text: subject },
              { type: 'text', text: hours.toString() }
            ]
          }
        ]
      }
    });
  }
}

export const whatsappService = new WhatsAppService();

export function useWhatsApp() {
  return {
    sendReminder: whatsappService.sendSessionReminder.bind(whatsappService),
    sendConfirmation: whatsappService.sendSessionConfirmation.bind(whatsappService),
    sendCompleted: whatsappService.sendSessionCompleted.bind(whatsappService)
  };
}