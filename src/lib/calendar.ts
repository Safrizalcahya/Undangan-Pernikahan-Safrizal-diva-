import { WeddingInvitation } from '../types/wedding';

function formatIcsDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

export function downloadWeddingCalendar(invitation: WeddingInvitation): void {
  const start = new Date(invitation.weddingDateISO);
  const validStart = Number.isNaN(start.getTime()) ? new Date(Date.now() + 86400000) : start;
  const end = new Date(validStart.getTime() + 4 * 60 * 60 * 1000);

  const title = `Pernikahan ${invitation.brideNickname} & ${invitation.groomNickname}`;
  const location = `${invitation.akadVenueName}, ${invitation.akadAddress}`;
  const description = `Akad Nikah: ${invitation.akadDateLabel} (${invitation.akadTimeLabel})\\nResepsi: ${invitation.resepsiDateLabel} (${invitation.resepsiTimeLabel})`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Temu Janji//Undangan Pernikahan//ID',
    'BEGIN:VEVENT',
    `UID:temu-janji-${validStart.getTime()}@undangan`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(validStart)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${location.replace(/,/g, '\\,')}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Pernikahan-${invitation.brideNickname}-${invitation.groomNickname}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
