const express = require('express');
const router = express.Router();
const db = require('../database');
const { requireAuth } = require('../auth');

// Get settings (public endpoint)
router.get('/', async (req, res) => {
  try {
    const settings = await db.get('SELECT * FROM settings WHERE id = 1');

    if (!settings) {
      // Return default settings if not found
      return res.json({
        site_title: 'My Links',
        site_description: 'Click any link below to visit',
        logo_type: 'icon',
        logo_value: 'fas fa-link'
      });
    }

    res.json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Update settings (admin endpoint)
router.put('/', requireAuth, async (req, res) => {
  const { site_title, site_description, logo_type, logo_value } = req.body;

  try {
    await db.run(
      `UPDATE settings
       SET site_title = ?, site_description = ?, logo_type = ?, logo_value = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = 1`,
      [site_title, site_description, logo_type || 'icon', logo_value]
    );

    const updatedSettings = await db.get('SELECT * FROM settings WHERE id = 1');
    res.json(updatedSettings);
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

module.exports = router;
