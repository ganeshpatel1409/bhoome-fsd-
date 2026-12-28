import express from 'express';

const router = express.Router();

router.get('/config', (req, res) => {
  const baseUrl = process.env.GEOSERVER_URL || 'http://localhost:8080/geoserver';
  res.json({
    wmsUrl: `${baseUrl}/bhoome/wms`,
    layerName: 'bhoome:parcels',
  });
});

export default router;
