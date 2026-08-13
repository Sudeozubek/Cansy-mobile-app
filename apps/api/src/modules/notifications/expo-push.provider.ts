export interface PushMessage {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface PushNotificationProvider {
  send(tokens: string[], message: PushMessage): Promise<void>;
}

interface ExpoPushTicket {
  status: 'ok' | 'error';
  message?: string;
}

export class ExpoPushProvider implements PushNotificationProvider {
  async send(tokens: string[], message: PushMessage): Promise<void> {
    if (tokens.length === 0) return;

    const messages = tokens.map((token) => ({
      to: token,
      title: message.title,
      body: message.body,
      data: message.data,
      sound: 'default',
    }));

    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messages),
    });

    if (!response.ok) {
      throw new Error(`Expo push failed: ${response.status}`);
    }

    const result = (await response.json()) as { data: ExpoPushTicket[] };
    const errors = result.data.filter((ticket) => ticket.status === 'error');
    if (errors.length > 0) {
      throw new Error(errors.map((ticket) => ticket.message).join(', '));
    }
  }
}
