/* Map helpers on Natural Earth 1:50m (world-atlas countries-50m.json, public domain) with d3-geo.
   rawPath() projects every vertex itself (no adaptive resampling), so two projections of one geometry have the same
   vertex list and can be morphed point by point. */
window.VOXGEO = {
  async load() {
    const topo = await (await fetch('../../vox-shorts/vendor/countries-50m.json')).json();
    this.topo = topo;
    this.countries = topojson.feature(topo, topo.objects.countries).features;
    return this;
  },
  byId(id) { return this.countries.find(f => +f.id === id); },
  noAntarctica() { return { type: 'FeatureCollection', features: this.countries.filter(f => +f.id !== 10) }; },
  rings(geom) { return geom.type === 'Polygon' ? geom.coordinates : geom.coordinates.flat(); },
  pts(geom, proj) { return this.rings(geom).map(r => r.map(p => proj(p))); },
  path(ptsRings) { return ptsRings.map(r => 'M' + r.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z').join(''); },
  lerpPts(A, B, f) { return A.map((r, i) => r.map((q, j) => [q[0] + (B[i][j][0] - q[0]) * f, q[1] + (B[i][j][1] - q[1]) * f])); },
  /* Africa = countries whose centroid lies in the continent box, minus the Arabian peninsula, the Levant and Malta. */
  africa() {
    const g = this.topo.objects.countries.geometries.filter(gm => {
      const f = this.byId(+gm.id); if (!f) return false;
      const [lon, lat] = d3.geoCentroid(f);
      return lon > -20 && lon < 52 && lat > -36 && lat < 35.5 && !(lon > 42 && lat > 12) && !(lon > 32 && lat > 30);
    });
    return topojson.merge(this.topo, g);
  },
};
