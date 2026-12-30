// Counts that Metronome is used (1.11.0): each device adds one to a total at most once a month.
// It sends the app's name, the device's time zone (Float keeps only its country) and whether it's this
// device's first count. No id, nothing about the person or what they play. The rules it follows are
// Float's docs/studio-v1.md.
//
// By itself, with an off switch, except where asking first is the law or the safer reading of it: a time
// zone in Europe, one we can't place, or a browser asking sites not to share (Global Privacy Control).
const APP = 'metronome';
const HOST = 'metronome.bitscribbles.com';   // copies and test addresses never count
const FLOAT = 'https://sync.bitscribbles.com/v1/count';

// Where European rules apply though the zone's name doesn't start with Europe/
const EUROPE_TOO = new Set(['Atlantic/Azores', 'Atlantic/Canary', 'Atlantic/Faeroe', 'Atlantic/Faroe', 'Atlantic/Jan_Mayen',
    'Atlantic/Madeira', 'Atlantic/Reykjavik', 'Arctic/Longyearbyen', 'Asia/Famagusta', 'Asia/Nicosia', 'Africa/Ceuta',
    'America/Cayenne', 'America/Guadeloupe', 'America/Marigot', 'America/Martinique', 'Indian/Mayotte', 'Indian/Reunion']);
export const askFirst = (zone, gpc = false) =>
    gpc || !/^(America|Africa|Antarctica|Asia|Atlantic|Australia|Indian|Pacific)\//.test(zone || '') || EUROPE_TOO.has(zone);

// What to do now: 'ask', 'tell' (show the notice), 'send' or null. Pure, so it can be tested.
// choice: 'on' | 'off' | null. told: the day the notice was first shown. tried: the last day we tried.
export function countStep({ ask, choice, told, sent, tried, today }) {
    if (choice === 'off') return null;
    if (choice !== 'on') {
        if (ask) return 'ask';
        if (!told || told >= today) return 'tell';     // never on the day they're told
    }
    return sent === today.slice(0, 7) || tried === today ? null : 'send';
}

export function makeCounter(store, usedBefore) {
    // Read before the app saves anything: a device that used Metronome before isn't new
    if (!store.get('bs-count-start')) store.set('bs-count-start', usedBefore ? 'before' : 'new');
    let zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
    const ask = askFirst(zone, navigator.globalPrivacyControl === true);
    const today = () => new Date().toISOString().slice(0, 10);
    const step = () => countStep({
        ask, choice: store.get('bs-count'), told: store.get('bs-count-told'),
        sent: store.get('bs-count-month'), tried: store.get('bs-count-tried'), today: today(),
    });

    async function run() {
        if (location.hostname !== HOST || step() !== 'send') return;
        const day = today();
        store.set('bs-count-tried', day);
        if (store.get('bs-count-tried') !== day) return;   // nothing can be remembered here, so it would count again and again
        const first = store.get('bs-count-start') === 'new' && !store.get('bs-count-month');
        try {
            const res = await fetch(FLOAT, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit', referrerPolicy: 'no-referrer',
                body: JSON.stringify({ app: APP, zone, first }),
            });
            if (res.status === 201) store.set('bs-count-month', day.slice(0, 7));
        } catch { /* offline: another day */ }
    }

    return {
        ask, run,
        isOn: () => { const c = store.get('bs-count'); return c === 'on' || (c !== 'off' && !ask); },
        // The card on the main screen, until it's answered
        card: () => (store.get('bs-count') ? null : ask ? 'ask' : 'tell'),
        told: () => { if (!ask && !store.get('bs-count-told')) store.set('bs-count-told', today()); },
        choose: (on) => { store.set('bs-count', on ? 'on' : 'off'); if (on) run(); },
    };
}
