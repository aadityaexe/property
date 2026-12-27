import { NOTIFICATION_EVENTS } from '@/lib/notifications/events';

describe('I23: All email templates escape HTML payloads', () => {
  test('escapes script/html injection in every emailHtml template', () => {
    const xss = '<img src=x onerror="alert(1)">';
    const payload = {
      propertyTitle: xss,
      reason: xss,
      date: xss,
      time: xss,
      status: xss,
      caseTitle: xss,
      remarks: xss,
      leadName: xss,
      isNewAgent: 'true',
      serviceType: xss,
      amount: xss,
      documentTitle: xss,
      location: xss,
      price: xss,
      type: xss,
    };

    for (const [key, tpl] of Object.entries(NOTIFICATION_EVENTS)) {
      if (!tpl.emailHtml) continue;
      const html = tpl.emailHtml(payload);
      expect(html).not.toContain('<img src=x');
      expect(html).toContain('&lt;img');
    }
  });
});
