// O que avisar e quando: o fim do timer e os hábitos com horário. Só funções puras.
import * as R from './rules.js';

const DAYS = 30, MAX = 400; // quem passa um mês sem abrir o app para de receber lembretes

/** Os lembretes de hoje em diante, um por horário: { at, day, time, habits }. Fica de fora o que já foi cumprido, ou a meta da semana já batida. */
export function reminders(docs, today, days = DAYS) {
  const timed = R.habitList(docs).filter((h) => R.timeOf(h)), out = [];
  for (let i = 0; i < days && timed.length; i++) {
    const day = R.addDays(today, i), [y, m, d] = day.split('-').map(Number), slots = {};
    for (const h of timed) {
      if (!R.isScheduled(h, day) || R.isDone(docs, day, h.id)) continue;
      if (R.isWeekly(h) && R.weekCount(docs, h, day) >= R.weekGoal(h, day)) continue;
      (slots[h.time] ||= []).push(h);
    }
    for (const time of Object.keys(slots).sort()) { const [hh, mm] = time.split(':').map(Number); out.push({ at: new Date(y, m - 1, d, hh, mm).getTime(), day, time, habits: slots[time] }); }
  }
  return out.slice(0, MAX);
}

/** O que venceu entre duas olhadas no relógio. Mais de 10 minutos atrasado já não é lembrete. */
export const due = (list, from, now) => list.filter((r) => r.at > from && r.at <= now && now - r.at < 600000);
