// node --test checks/count.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { askFirst, countStep } from '../src/count.js';

test('Europe, unknown places and Global Privacy Control ask first', () => {
    for (const z of ['Europe/Paris', 'Europe/London', 'Atlantic/Canary', 'Asia/Nicosia', 'Indian/Reunion', 'America/Martinique', 'GB', 'Eire', 'CET', 'UTC', 'Etc/GMT+1', '', undefined]) assert.equal(askFirst(z), true, z);
    for (const z of ['America/Vancouver', 'Asia/Tokyo', 'Australia/Sydney', 'Pacific/Auckland']) assert.equal(askFirst(z), false, z);
    assert.equal(askFirst('America/Vancouver', true), true);
});
test('what happens when', () => {
    const at = (o) => countStep({ ask: false, choice: null, told: null, sent: null, tried: null, today: '2027-02-03', ...o });
    assert.equal(at({}), 'tell');
    assert.equal(at({ told: '2027-02-03' }), 'tell', 'never on the day they are told');
    assert.equal(at({ told: '2027-02-02' }), 'send');
    assert.equal(at({ told: '2027-02-02', tried: '2027-02-03' }), null, 'one try a day');
    assert.equal(at({ told: '2027-01-02', sent: '2027-02' }), null, 'once a month');
    assert.equal(at({ told: '2027-01-02', sent: '2027-01' }), 'send');
    assert.equal(at({ told: '2027-01-02', choice: 'off' }), null);
    assert.equal(at({ ask: true, told: '2027-01-02' }), 'ask');
    assert.equal(at({ ask: true, choice: 'on' }), 'send');
    assert.equal(at({ ask: true, choice: 'off' }), null);
});
