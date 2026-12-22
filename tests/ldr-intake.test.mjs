import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLdrIntake, getLdrIntakeError, applyLdrIntake, formatLdrLocation } from '../src/lib/ldrIntake.js';

const request = { ldrEnabled: true, ldrOriginCity: ' Kota A ', ldrOriginCountry: ' Negara A ', ldrDestinationCity: 'Kota B', ldrDestinationCountry: 'Negara B' };
test('missing or string flags do not opt legacy customers into LDR', () => {
  for (const value of [undefined, false, 'true', 1]) assert.equal(normalizeLdrIntake({ ...request, ldrEnabled: value }).ldrEnabled, false);
});
test('inactive request does not submit stale location data', () => assert.equal(normalizeLdrIntake({ ...request, ldrEnabled: false }).ldrOriginCity, ''));
test('active request preserves user locations without inventing facts', () => {
  const value = normalizeLdrIntake(request);
  assert.equal(value.ldrOriginCity, 'Kota A'); assert.equal(value.ldrDestinationCoordinates, '');
});
test('a country-only destination is sufficient intake until confirmed', () => assert.equal(getLdrIntakeError({ ...request, ldrDestinationCity: '', ldrDestinationCountry: 'Taiwan' }), ''));
test('enabled request requires both location groups and supports English errors', () => {
  assert.match(getLdrIntakeError({ ...request, ldrOriginCity: '', ldrOriginCountry: '' }), /kota atau negara kamu/);
  assert.match(getLdrIntakeError({ ...request, ldrDestinationCity: '', ldrDestinationCountry: '' }, 'en'), /recipient/);
});
test('invalid or excessive values are rejected without truncating customer data', () => {
  assert.notEqual(getLdrIntakeError({ ...request, ldrOriginCity: {} }), '');
  assert.notEqual(getLdrIntakeError({ ...request, ldrOriginCity: 'a'.repeat(121) }), '');
});
test('supported links and zero coordinates remain usable; unsafe URL schemes do not', () => {
  for (const value of ['https://maps.app.goo.gl/example', 'https://www.google.com/maps?q=0,0', '0,0']) assert.equal(getLdrIntakeError({ ...request, ldrOriginCoordinates: value }), '');
  for (const value of ['javascript:alert(1)', 'data:text/html,test', 'not-a-link']) assert.notEqual(getLdrIntakeError({ ...request, ldrOriginCoordinates: value }), '');
});
test('applying a legacy order preserves an existing admin-authored LDR gift', () => assert.deepEqual(applyLdrIntake({ ldrEnabled: true, ldrMessage: 'Original' }, { moment: 'LDR' }), {}));
test('explicit opt-out hides without erasing previously edited fields', () => assert.deepEqual(applyLdrIntake({ ldrOriginCity: 'A' }, { ldrEnabled: false }), { ldrEnabled: false }));
test('unchanged intake retains confirmed pins and manually confirmed distance', () => {
  const existing = { ...normalizeLdrIntake(request), ldrOriginCoordinates: '0,0', ldrDestinationCoordinates: '20,100', ldrDistanceKm: 123 };
  const update = applyLdrIntake(existing, request);
  assert.equal(update.ldrOriginCoordinates, '0,0'); assert.equal(update.ldrDestinationCoordinates, '20,100');
  assert.equal(Object.hasOwn(update, 'ldrDistanceKm'), false);
});
test('changed origin resets only its old pin and the old distance', () => {
  const existing = { ...normalizeLdrIntake(request), ldrOriginCoordinates: '0,0', ldrDestinationCoordinates: '20,100', ldrDistanceKm: 123, introText: ['Unchanged'], timeStartDate: '2000-01-01' };
  const update = applyLdrIntake(existing, { ...request, ldrOriginCity: 'New city' });
  assert.equal(update.ldrOriginCoordinates, ''); assert.equal(update.ldrDestinationCoordinates, '20,100'); assert.equal(update.ldrDistanceKm, '');
  const result = { ...existing, ...update };
  assert.deepEqual(result.introText, existing.introText); assert.equal(result.timeStartDate, existing.timeStartDate);
});
test('new Maps link replaces an old pin and invalidates stale distance', () => {
  const existing = { ...normalizeLdrIntake(request), ldrOriginCoordinates: '0,0', ldrDistanceKm: 100 };
  const update = applyLdrIntake(existing, { ...request, ldrOriginCoordinates: 'https://maps.app.goo.gl/new' });
  assert.equal(update.ldrOriginCoordinates, 'https://maps.app.goo.gl/new'); assert.equal(update.ldrDistanceKm, '');
});
test('location labels avoid duplicate country/city text', () => {
  assert.equal(formatLdrLocation({ ldrDestinationCountry: 'Taiwan' }, 'Destination'), 'Taiwan');
  assert.equal(formatLdrLocation({ ldrOriginCity: 'Singapore', ldrOriginCountry: 'Singapore' }, 'Origin'), 'Singapore');
});
