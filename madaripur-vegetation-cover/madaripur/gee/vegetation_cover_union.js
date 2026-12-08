// Union-wise vegetation coverage % - Madaripur (Sentinel-2 NDVI + ESA WorldCover)
// Vegetation = NDVI above threshold AND land cover is tree/shrub (cropland excluded)

// 1. UNION SHAPEFILE -- uploaded asset, imported into the script as "Roi2"
var unions = Roi2;
// Or load it by path instead (then delete the line above):
// var unions = ee.FeatureCollection('projects/YOUR_PROJECT/assets/YOUR_ASSET_NAME');

// Column that holds the union names (the shapefile column is called UNION)
var nameField = 'UNION';

print('Columns in your shapefile:', unions.first().propertyNames());
print('Number of unions:', unions.size());

// Union area (calculated from each polygon)
unions = unions.map(function(f) {
  var a = f.geometry().area(1);          // m2
  return f.set({
    area_km2: a.divide(1e6),
    area_ha: a.divide(1e4)
  });
});

var roi = unions.geometry();

// 2. SENTINEL-2 MEDIAN COMPOSITE
var img = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(roi)
  .filterDate('2026-01-01', '2026-10-30')
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10))
  .select(['B8', 'B4'])      // only the bands needed -> less memory
  .median();

// 3. NDVI
var ndvi = img.normalizedDifference(['B8', 'B4']).rename('NDVI');

// 4. LAND COVER (ESA WorldCover 10 m) -- used to separate vegetation from agriculture
//    10 Tree cover | 20 Shrubland | 30 Grassland | 40 Cropland | 50 Built-up
//    60 Bare | 80 Water | 90 Herbaceous wetland | 95 Mangroves
var landcover = ee.ImageCollection('ESA/WorldCover/v200').first().select('Map');

// Classes counted as vegetation (cropland 40 is deliberately NOT included)
var vegClasses = [10, 20, 95];
var vegLandcover = landcover.remap(vegClasses, ee.List.repeat(1, vegClasses.length), 0);

// 5. VEGETATION MASK
var vegThreshold = 0.3;   // minimum NDVI to count as green vegetation
var veg = ndvi.gte(vegThreshold)
  .and(vegLandcover.eq(1))
  .multiply(100)
  .rename('VEG_COVER_PCT');

// 6. MAP
var ndviPalette = ['#a50026', '#d73027', '#f46d43', '#fdae61', '#fee08b',
                   '#d9ef8b', '#a6d96a', '#66bd63', '#1a9850', '#006837'];

Map.centerObject(roi);
Map.addLayer(ndvi.clip(roi), {min: -0.1, max: 0.9, palette: ndviPalette}, 'NDVI', false);
Map.addLayer(veg.clip(roi).selfMask(), {palette: ['#006837']}, 'Vegetation (no cropland)');
Map.addLayer(unions.style({color: 'black', fillColor: '00000000', width: 1}), {}, 'Unions');

// 7. UNION-WISE VEGETATION COVERAGE %
var stats = veg.reduceRegions({
  collection: unions,
  reducer: ee.Reducer.mean().setOutputs(['veg_cover_pct']),
  scale: 10,
  tileScale: 16
});

// Vegetated area (ha) = union area x vegetation coverage %
stats = stats.map(function(f) {
  var vegArea = ee.Number(f.get('area_ha'))
    .multiply(ee.Number(f.get('veg_cover_pct')).divide(100));
  return f.set('veg_area_ha', vegArea);
});

// Print table without geometry (lighter, works with any column names)
print('Union-wise vegetation coverage:',
      stats.map(function(f) { return ee.Feature(null, f.toDictionary()); }));

print(ui.Chart.feature.byFeature(stats, nameField, 'veg_cover_pct')
  .setChartType('ColumnChart')
  .setOptions({
    title: 'Vegetation coverage (%) by union (cropland excluded)',
    hAxis: {title: 'Union'},
    vAxis: {title: 'Vegetation coverage (%)', viewWindow: {min: 0, max: 100}},
    legend: {position: 'none'}
  }));

// 8. EXPORT TABLE TO GOOGLE DRIVE (CSV)
Export.table.toDrive({
  collection: stats,
  description: 'Vegetation_cover_union_Madaripur',
  folder: 'GEE_exports',
  fileFormat: 'CSV'
});

// 9. EXPORT NDVI RASTER TO GOOGLE DRIVE (GeoTIFF)
Export.image.toDrive({
  image: ndvi.clip(roi),
  description: 'NDVI_Madaripur_Sentinel2',
  folder: 'GEE_exports',
  region: roi,
  scale: 10,
  crs: 'EPSG:4326',
  maxPixels: 1e13
});

// 10. EXPORT VEGETATION COVER RASTER TO GOOGLE DRIVE (GeoTIFF)
//     1 = vegetation (NDVI >= threshold, tree/shrub/mangrove), 0 = non-vegetation
Export.image.toDrive({
  image: veg.divide(100).toByte().clip(roi),
  description: 'Vegetation_cover_Madaripur',
  folder: 'GEE_exports',
  region: roi,
  scale: 10,
  crs: 'EPSG:4326',
  maxPixels: 1e13
});
