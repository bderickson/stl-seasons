# STL Seasons

A fork of [nyc-seasons](https://github.com/x/nyc-seasons) ([12seasons.nyc](https://12seasons.nyc)) by Devon Peticolas, adapted for St. Louis.

**Live site:** [stl-seasons.derickson.me](https://stl-seasons.derickson.me)

## What's different

- **St. Louis focused** — coordinates, timezone, and weather data are set for STL
- **`data/` directory** — contains a pipeline for downloading and processing hourly historical weather data for any locale using [Open-Meteo](https://open-meteo.com/)
- **Customizable** — can be adapted for any city (see below)

## Adapting for another city

1. **Get weather data:** Follow the instructions in [`data/README.md`](data/README.md) to download an Open-Meteo CSV for your location and generate a new `temps.js`.

2. **Update `js/app.js`:** Change the latitude and longitude at the top of the file:
   ```js
   const lat = YOUR_LAT;
   const lon = YOUR_LON;
   ```

3. **Update `index.html`:** Replace "St. Louis" in the `<h1>` tag with your city name.

## Credits

All creative credit goes to [Devon Peticolas](https://peticol.as) and the original [12seasons.nyc](https://12seasons.nyc).
