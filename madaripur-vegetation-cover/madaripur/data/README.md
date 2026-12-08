# Data

| File | Description |
|---|---|
| `vegetation_cover_union_madaripur.csv` | Union-wise results (59 unions), cleaned copy of the Google Earth Engine export |
| `Vegetation_cover_union_Madaripur_original.xlsx` | The original export, unchanged |

## Columns

| Column | Meaning |
|---|---|
| `DISTCODE`, `DISTRICT`, `DIVISION` | District code and names |
| `UPAZILA`, `UNION` | Upazila and union names |
| `RecID`, `THCODE`, `UNGEO` | Administrative codes from the union boundary file |
| `area_ha`, `area_km2` | Union area, calculated from the polygon (hectares, km²) |
| `veg_cover_pct` | Vegetation cover: share of the union area (%) that is vegetation (original column name: `veg_cover_%`) |
| `veg_area_ha` | Vegetated area (ha) = `area_ha` × `veg_cover_pct` / 100 |

Vegetation cover is a share of the **whole** union area, including rivers and other water.

## Input data (not stored here)

| Layer | Source |
|---|---|
| Union boundaries | Bangladesh union boundary shapefile (uploaded to Earth Engine as an asset) |
| NDVI | Sentinel-2 Surface Reflectance Harmonized (`COPERNICUS/S2_SR_HARMONIZED`), bands B8 and B4, median composite of 2026-01-01 to 2026-10-30, scenes with under 10% cloud |
| Land cover | ESA WorldCover v200 (`ESA/WorldCover/v200`), 10 m |
