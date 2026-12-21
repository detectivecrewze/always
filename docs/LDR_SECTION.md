# Memoria LDR section

Optional section between Letter/Intro and Reason Cards. Existing gifts are unchanged: the renderer requires the literal boolean `ldrEnabled === true`. Missing, false, or string values do not enable it. There is no migration or batch update of existing gifts.

## Studio

Open a gift's Studio editor, select **LDR**, and enable **Aktifkan section LDR**. Edit the heading, message, cities/countries and closing line. Location defaults are empty; never infer a customer's city, coordinate, or distance.

Select **A · Pin asal** or **B · Pin tujuan** and click/tap the world map. For precise positions, paste decimal `latitude, longitude` or a full Google Maps URL containing coordinates. Short `maps.app.goo.gl` links cannot supply coordinates; expand them manually or use coordinates. City names are editable labels and are not geocoded.

**Save Changes** uses the existing gift API and refreshes the gift preview. Disabling LDR hides the section without removing its fields. No change to customer forms, music, uploads, authentication, payment, or other sections is required.

## Additive fields

When processing a real order, carry the same LDR fields into `gift:{slug}` and `draft:{slug}` as applicable:

```js
{
  ldrEnabled: false,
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

## Map asset and compatibility

The generalized coastline is bundled locally from Natural Earth's public-domain land data; source/license are in `src/data/ldr-land.NOTICE.md`. Projection, map selection and flight rendering run locally. There is no map API key, online tile dependency, geocoding, or location permission.

Theme variables match the existing gift palette. The optional section uses the same renderer inside Studio and recipient views. Existing save behavior carries unknown/additive fields through without changing non-LDR fields.

Only source and this documentation belong in a release. Local QA scripts, runtime fixture additions in `data/gifts.json`, screenshots and environment files must remain excluded.
