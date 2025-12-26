const express = require('express');
const fetch = require('node-fetch');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({ 
    status: 'GPS Relay Server Running',
    timestamp: new Date().toISOString()
  });
});

app.get('/relay', async (req, res) => {
  try {
    const { lat, lon, satellites, signal, battery, key } = req.query;
    
    console.log('📡 Received from ESP32:', { lat, lon, satellites, signal });
    
    if (!lat || !lon) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing lat/lon' 
      });
    }
    
    const data = {
      lat: parseFloat(lat),
      lon: parseFloat(lon),
      satellites: parseInt(satellites) || 0,
      signal: parseInt(signal) || 0,
      battery: parseInt(battery) || 100,
      altitude: 933.5,
      speed: 0,
      key: key || 'smartgps2025!'
    };
    
    console.log('📤 Forwarding to Vercel...');
    
    const response = await fetch('https://gps-tracker-vercel.vercel.app/api/gps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    console.log('✅ Vercel response:', result);
    
    res.json({
      success: true,
      message: 'Data forwarded to Vercel',
      vercel_response: result
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 GPS Relay Server running on port ${PORT}`);
});