# Memoria LDR section

Optional section between Letter/Intro and Reason Cards. Existing gifts are unchanged: the renderer requires the literal boolean `ldrEnabled === true`. Missing, false, or string values do not enable it. There is no migration or batch update of existing gifts.

## Studio

Open a gift's Studio editor, select **LDR**, and enable **Aktifkan section LDR**. Edit the heading, message, cities/countries and closing line. Location defaults are empty; never infer a customer's city, coordinate, or distance.

Select **A · Pin asal** or **B · Pin tujuan** and click/tap the world map. For precise positions, paste decimal `latitude, longitude` or a full Google Maps URL containing coordinates. Short `maps.app.goo.gl` links cannot supply coordinates; expand them manually or use coordinates. City names are editable labels and are not geocoded.

**Save Changes** uses the existing gift API and refreshes the gift preview. Disabling LDR hides the section without removing its fields.

## Customer form intake

Step 1 places **Tambahkan peta LDR** after the relationship choices. It is independent of the occasion and defaults off for Personal and Circle forms. **Lihat Contoh LDR** remains available while off; the modal uses the actual section renderer, follows the selected theme and language, and explicitly shows example locations rather than interpreting customer text as pins.

When enabled, each person supplies a city/district or country, with an optional Maps link. Country-only entries are accepted so unknown details can be confirmed later. Customers do not enter distance or use the Studio coordinate controls. The existing draft flow saves these fields, and the review summary, Detail Order, Incoming Orders, Live Drafts and History show the request and both locations.

`src/lib/ldrIntake.js` shares validation and normalization between the form and order API. Only an explicit boolean `true` enables intake. Labels are trimmed without rewriting their contents. Active requests require both location groups and reject oversized values or unsafe link schemes. New form submissions with an explicit opt-out clear intake locations from the submitted order.

**Apply to Gift** transfers the request to Studio. Unchanged locations with no new link retain admin-confirmed pins; changed locations clear the affected stale pin, and changed labels/pins clear the old distance for reconfirmation. Other gift fields and custom LDR copy are preserved. Short Maps links remain available to open in Studio but never create an inferred pin. Admins must confirm pins and distance using the existing controls.

Legacy drafts with `moment: "LDR"` keep that occasion without automatically enabling the new option. Legacy orders and cached old form submissions that omit `ldrEnabled` do not acquire an implicit opt-out and do not disable an existing admin-authored LDR section. An explicit false flag hides the section without deleting stored gift fields. Music, uploads, authentication, payment and unrelated gift sections are unchanged by this intake feature.

## Additive fields

When processing a real order, carry the same LDR fields into `gift:{slug}` and `draft:{slug}` as applicable:

```js
{
  ldrEnabled: false,
  ldrLocale: 'id', // 'id' | 'en'
  ldrVehicle: 'plane', // 'plane' | 'bus'
  ldrMapZoom: 'normal', // 'normal' | 'closeup'
  ldrPreTitle: 'a little map of us',
  ldrTitle1: 'Ada Jarak,',
  ldrTitle2: 'Ada Kita',
  ldrOriginCity: '',
  ldrOriginCountry: '',
  ldrDestinationCity: '',
  ldrDestinationCountry: '',
  ldrOriginCoordinates: '',
  ldrDestinationCoordinates: '',
  ldrDistanceKm: '',
  ldrMessage: '',
  ldrFootnote: ''
}
```

Coordinates are optional strings. Valid latitude is -90 to 90 and longitude -180 to 180; `0,0` is valid. A missing/invalid coordinate hides that pin. A flight requires two distinct projected positions. The gift fits both points, handles the date line, and calculates the plane's path and orientation from those points. Reduced motion displays a static plane.

Distance is a separate, manually confirmed positive number. It appears only if both city names are present. It is never inferred from the map, city labels, or coordinates and is not a flight itinerary distance.

`ldrLocale` only switches the built-in labels and distance text (`'id'` for Dari/Untuk/Sekitar, `'en'` for From/To/About); a missing value means Indonesian, and Studio's LDR tab sets it via **Bahasa label LDR**.

`ldrVehicle` switches the animated route icon (`'plane'` default, `'bus'` upright side-view facing direction of travel) and `ldrMapZoom` switches between default framing (`'normal'`) and tighter regional framing (`'closeup'`) for nearby cities, both set in Studio's LDR tab.

## Map asset and compatibility

The generalized coastline is bundled locally from Natural Earth's public-domain land data; source/license are in `src/data/ldr-land.NOTICE.md`. Projection, map selection and flight rendering run locally. There is no map API key, online tile dependency, geocoding, or location permission.

Theme variables match the existing gift palette. The optional section uses the same renderer inside Studio and recipient views. Existing save behavior carries unknown/additive fields through without changing non-LDR fields.

Only source and this documentation belong in a release. Local QA scripts, runtime fixture additions in `data/gifts.json`, screenshots and environment files must remain excluded.
