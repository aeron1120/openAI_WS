// 시각에 따라 달라지는 상태 계산. 같은 콘텐츠로 '그 시각의 사이트'를 만들 수 있게 합니다.
// - 행사: end가 지나면 'done', start가 있으면 'scheduled', 없으면 콘텐츠에 적힌 상태
// - 자료: materialsOpenAt 전이면 'locked' (미션·슬라이드·예제를 그리지 않음)
// - 신청: 행사가 시작되면 recruitment.open을 끕니다

const at = value => value ? Date.parse(value) : NaN;
// 날짜만 공지한 행사는 한국 시간 자정부터 그날의 일정으로 표시합니다.
export const calendarStart = event => event.start ?? (event.date ? `${event.date}T00:00:00+09:00` : null);
const afterEventDay = date => date ? Date.parse(`${date}T00:00:00+09:00`) + 86_400_000 : NaN;

// '11/2 (월) 18:00' 형식 (한국 시간)
export function shortTime(value, timeZone, dateOnly = false) {
  const date = new Date(value);
  const part = options => new Intl.DateTimeFormat('ko-KR', { timeZone, ...options }).formatToParts(date);
  const pick = (parts, type) => parts.find(p => p.type === type)?.value;
  const md = part({ month: 'numeric', day: 'numeric' });
  const weekday = new Intl.DateTimeFormat('ko-KR', { timeZone, weekday: 'short' }).format(date);
  const day = `${pick(md, 'month')}/${pick(md, 'day')} (${weekday})`;
  if (dateOnly) return day;
  const hm = part({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  return `${day} ${pick(hm, 'hour')}:${pick(hm, 'minute')}`;
}

function resolveEvent(event, time, timeZone) {
  if (!event) return event;
  const resolved = { ...event };
  const start = calendarStart(event);
  const end = event.end ? at(event.end) : afterEventDay(event.date);
  if (time >= end) resolved.status = 'done';
  else if (event.start && time >= at(event.start)) resolved.status = 'live';
  else if (start) resolved.status = 'scheduled';
  if (start) resolved.badge = shortTime(start, timeZone, !event.start);
  return resolved;
}

// Studio Session은 매주 열리므로, 아직 끝나지 않은 가장 가까운 회차를 대표 일정으로 씁니다.
function resolveStudio(studio, time, timeZone) {
  const sessions = (studio.sessions ?? []).filter(s => s.start)
    .map(s => ({ ...s, ...resolveEvent(s, time, timeZone) }))
    .sort((a, b) => at(a.start) - at(b.start));
  const next = sessions.find(s => s.status !== 'done') ?? null;
  const event = next ? { ...next } : { status: 'weekly', start: null, end: null, place: null };
  return { ...studio, sessions, next, event };
}

export function resolveContent(content, time) {
  const { timeZone } = content.site;
  const workshops = content.workshops.map(w => {
    const locked = w.materials === 'open' && w.materialsOpenAt && time < at(w.materialsOpenAt);
    const event = resolveEvent(w.event, time, timeZone);
    return {
      ...w,
      event,
      recruitment: ['live', 'done'].includes(event?.status) ? { ...w.recruitment, open: false } : w.recruitment,
      materials: locked ? 'locked' : w.materials,
      opensLabel: locked ? shortTime(w.materialsOpenAt, timeZone) : null
    };
  });
  const openNumbers = new Set(workshops.filter(w => w.materials === 'open').map(w => w.number));
  const signup = content.showcase.recruitment;
  return {
    ...content,
    workshops,
    studio: resolveStudio(content.studio, time, timeZone),
    showcase: {
      ...content.showcase,
      event: resolveEvent(content.showcase.event, time, timeZone),
      recruitment: signup && {
        ...signup,
        open: time >= at(signup.opensAt) && time < at(signup.closesAt),
        closed: time >= at(signup.closesAt)
      }
    },
    projects: content.projects.filter(p => p.workshop == null || openNumbers.has(p.workshop)),
    now: time
  };
}

// 화면이 바뀌는 시각들. 이 시각들 사이에서는 사이트가 똑같습니다.
export function boundaries(content) {
  const times = new Set();
  const add = value => { if (value && !Number.isNaN(at(value))) times.add(at(value)); };
  for (const w of content.workshops) {
    add(w.materialsOpenAt); add(w.event?.start); add(w.event?.end);
    if (w.event?.date && !w.event.end) times.add(afterEventDay(w.event.date));
  }
  for (const item of [content.studio, content.showcase]) { add(item.event?.start); add(item.event?.end); }
  add(content.showcase.recruitment?.opensAt);
  add(content.showcase.recruitment?.closesAt);
  for (const s of content.studio.sessions ?? []) { add(s.start); add(s.end); }
  return [...times].sort((a, b) => a - b);
}
