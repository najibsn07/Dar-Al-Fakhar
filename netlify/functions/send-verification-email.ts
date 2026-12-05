export interface HandlerEvent {
  httpMethod: string;
  body: string | null;
}

export async function handler(event: HandlerEvent) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method Not Allowed' }),
    };
  }

  let payload: {
    to?: string;
    customerName?: string;
    orderRef?: string;
    amountDisplay?: string;
  } = {};

  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Invalid JSON payload' }),
    };
  }

  const { to, customerName, orderRef, amountDisplay } = payload;
  if (!to || !orderRef) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Missing recipient email or order reference' }),
    };
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.FROM_EMAIL || 'Dar Al-Fakhar <onboarding@resend.dev>';

  if (!resendApiKey) {
    return {
      statusCode: 200,
      body: JSON.stringify({
        sent: false,
        fallback: 'mailto',
        message: 'RESEND_API_KEY not configured on Netlify; use client mailto fallback.',
      }),
    };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject: `Dar Al-Fakhar · Payment Confirmed for Order ${orderRef}`,
        text: [
          `Hello ${customerName || 'Valued Client'},`,
          '',
          `We have verified and confirmed receipt of your bank transfer for order ${orderRef} (${amountDisplay || ''}).`,
          'Your handcrafted Moroccan pottery order is now moving into preparation.',
          '',
          'Thank you for choosing Dar Al-Fakhar · Atelier, Bab Chaaba, Safi, Maroc.',
        ].join('\n'),
      }),
    });

    if (!response.ok) {
      return {
        statusCode: 200,
        body: JSON.stringify({ sent: false, fallback: 'mailto' }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ sent: true }),
    };
  } catch {
    return {
      statusCode: 200,
      body: JSON.stringify({ sent: false, fallback: 'mailto' }),
    };
  }
}
