import cron from 'node-cron';
import IssueRecord from '../models/IssueRecord.js';
import { sendMail, emailEnabled } from '../utils/mailer.js';
import { calcFee, daysLate } from '../utils/fee.js';

const COOLDOWN_MS = 20 * 60 * 60 * 1000; // don't email the same book twice in a day
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// One email per student, listing all of their overdue books
export async function sendOverdueReminders({ force = false } = {}) {
  const now = new Date();
  const q = { status: 'issued', dueDate: { $lt: now } };
  if (!force)
    q.$or = [{ lastReminderAt: null }, { lastReminderAt: { $lt: new Date(now - COOLDOWN_MS) } }];

  const records = await IssueRecord.find(q).populate('book', 'title').populate('student', 'name email');
  const byStudent = new Map();
  for (const r of records) {
    if (!r.student?.email) continue;
    const k = String(r.student._id);
    if (!byStudent.has(k)) byStudent.set(k, { student: r.student, items: [] });
    byStudent.get(k).items.push(r);
  }

  let emails = 0, failed = 0;
  for (const { student, items } of byStudent.values()) {
    const rows = items.map((r) => ({ title: r.book?.title || 'A book', late: daysLate(r.dueDate), fee: calcFee(r.dueDate) }));
    const text = `Hi ${student.name},\n\nThese library books are overdue:\n\n` +
      rows.map((x) => `- ${x.title}: ${x.late} day(s) late, fee so far Rs ${x.fee}`).join('\n') +
      `\n\nPlease return them soon. The late fee grows every day.\n\nCampusLibrary`;
    const html = `<p>Hi ${esc(student.name)},</p><p>These library books are overdue:</p><ul>` +
      rows.map((x) => `<li><b>${esc(x.title)}</b>: ${x.late} day(s) late, fee so far &#8377;${x.fee}</li>`).join('') +
      `</ul><p>Please return them soon. The late fee grows every day.</p><p>CampusLibrary</p>`;
    try {
      await sendMail({ to: student.email, subject: `Overdue: ${items.length} book${items.length > 1 ? 's' : ''} to return`, text, html });
      await IssueRecord.updateMany({ _id: { $in: items.map((i) => i._id) } }, { lastReminderAt: now });
      emails++;
    } catch (e) {
      console.error('Reminder failed for', student.email, '-', e.message);
      failed++;
    }
  }
  return { students: byStudent.size, overdueBooks: records.length, emails, failed, delivered: emailEnabled() };
}

export function scheduleOverdueReminders() {
  const expr = process.env.REMINDER_CRON || '0 9 * * *'; // every day at 9:00
  if (!cron.validate(expr)) return console.warn('Invalid REMINDER_CRON, reminders not scheduled');
  cron.schedule(expr, () => sendOverdueReminders().catch((e) => console.error('Reminder job error:', e.message)));
  console.log(`Overdue reminders scheduled (${expr}). Email is ${emailEnabled() ? 'ON' : 'OFF, reminders will be printed here instead'}.`);
}