# Union-wise vegetation cover of Madaripur district, Bangladesh

Vegetation cover (%) for each of the 59 unions of Madaripur district, calculated in Google Earth Engine from
Sentinel-2 NDVI and ESA WorldCover. Cropland is excluded, so "vegetation" here means tree cover, shrubland and
mangroves, not total greenness.

![Vegetation cover map](figures/vegetation_cover_map.png)

## Method

1. Sentinel-2 surface-reflectance images (2026-01-01 to 2026-10-30, cloud cover under 10%) were combined into a
   median composite, and NDVI = (B8 − B4) / (B8 + B4) was calculated.
2. A 10 m cell counts as vegetation if **NDVI ≥ 0.3** and the ESA WorldCover class is tree cover (10), shrubland (20)
   or mangroves (95). Cropland (40) and grassland (30) are not counted.
3. For each union, vegetation cover is the mean of the 0/1 vegetation mask at 10 m, in percent. Vegetated area (ha)
   is union area × cover.

The script is in [`gee/vegetation_cover_union.js`](gee/vegetation_cover_union.js). It also exports the NDVI and the
vegetation rasters as GeoTIFFs.

## Results

- **District:** 32.4% of the district's 1,134.7 km² is vegetation (36,805 ha), area-weighted over the 59 unions.
- **Unions:** mean 34.8%, median 34.1%, range 0.9% to 67.3%.

| Upazila | Unions | Area (km²) | Vegetation cover (%) |
|---|---|---|---|
| Kalkini | 15 | 280.94 | 38.44 |
| Madaripur Sadar | 16 | 284.23 | 35.73 |
| Rajoir | 10 | 229.79 | 28.25 |
| Shibchar | 18 | 339.76 | 27.55 |
| **Madaripur district** | **59** | **1,134.72** | **32.44** |

- **Highest:** Gopalpur (Kalkini, 67.3%), Kazibakai (Kalkini, 56.4%), Pourasabha (Madaripur Sadar, 54.2%).
- **Lowest:** Char Janajat (Shibchar, 0.9%), Kanthalbari (Shibchar, 9.3%), Bandarkhola (Shibchar, 10.4%).
  These are large river and char areas, which also show as very low NDVI in the NDVI map.

![Vegetation cover by union](results/vegetation_cover_by_union.png)

![NDVI map](figures/ndvi_map.png)

## Repository structure

```
gee/       Google Earth Engine script (JavaScript)
data/      Union-wise results (CSV and the original Excel export) and a data dictionary
scripts/   summarize_results.py: upazila summary and bar chart from the CSV
results/   Summary table and chart written by the script
figures/   Vegetation cover map and NDVI map
```

## How to reproduce

1. Upload the Madaripur union shapefile to Google Earth Engine as an asset and import it as `Roi2`
   (or load it by path, as described in the script).
2. Open `gee/vegetation_cover_union.js` in the Earth Engine Code Editor and run it. The union-name column is set to `UNION`.
3. Start the export tasks in the Tasks tab: the CSV table and the two GeoTIFFs go to the `GEE_exports` folder in Google Drive.
4. Summarise the table locally:

```bash
pip install -r requirements.txt
python scripts/summarize_results.py
```

## Limitations

- Vegetation cover is a percentage of the **whole** union area, including rivers, so unions with a lot of river or
  char land have low values even if their land is well vegetated.
- The NDVI threshold (0.3) is a fixed choice and has not been tested against reference data. There is no accuracy assessment.
- ESA WorldCover v200 describes land cover for 2021, while the NDVI composite is from 2026, so land-cover change in between is not captured.
- At 10 m, trees in homesteads and villages can be mapped as built-up and so may be missed, which can lower the cover in settled areas.
- The composite spans most of the year (January to October) and mixes dry and monsoon conditions.

## Licence

All rights reserved. No permission is granted to reuse, copy or redistribute the contents of this repository
without the written permission of the author (see `LICENSE`).
