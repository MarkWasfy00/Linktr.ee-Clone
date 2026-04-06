const express = require('express');
const router = express.Router();
const db = require('../database');
const { requireAuth } = require('../auth');

// Get all active links (public endpoint)
router.get('/', async (req, res) => {
  try {
    const links = await db.all(
      'SELECT id, title, url, icon, position FROM links WHERE active = 1 ORDER BY position ASC'
    );
    res.json(links);
  } catch (error) {
    console.error('Error fetching links:', error);
    res.status(500).json({ error: 'Failed to fetch links' });
  }
});

// Get all links including inactive (admin endpoint)
router.get('/admin', requireAuth, async (req, res) => {
  try {
    const links = await db.all(
      'SELECT * FROM links ORDER BY position ASC'
    );
    res.json(links);
  } catch (error) {
    console.error('Error fetching links:', error);
    res.status(500).json({ error: 'Failed to fetch links' });
  }
});

// Get a single link by ID
router.get('/:id', async (req, res) => {
  try {
    const link = await db.get(
      'SELECT * FROM links WHERE id = ?',
      [req.params.id]
    );

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    res.json(link);
  } catch (error) {
    console.error('Error fetching link:', error);
    res.status(500).json({ error: 'Failed to fetch link' });
  }
});

// Create a new link
router.post('/', requireAuth, async (req, res) => {
  const { title, url, icon, position, active } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: 'Title and URL are required' });
  }

  try {
    // If no position is provided, set it to the highest position + 1
    let finalPosition = position;
    if (finalPosition === undefined || finalPosition === null) {
      const maxPos = await db.get('SELECT MAX(position) as max FROM links');
      finalPosition = (maxPos.max || 0) + 1;
    }

    const result = await db.run(
      'INSERT INTO links (title, url, icon, position, active) VALUES (?, ?, ?, ?, ?)',
      [title, url, icon || null, finalPosition, active !== undefined ? active : 1]
    );

    const newLink = await db.get('SELECT * FROM links WHERE id = ?', [result.id]);
    res.status(201).json(newLink);
  } catch (error) {
    console.error('Error creating link:', error);
    res.status(500).json({ error: 'Failed to create link' });
  }
});

// Update a link
router.put('/:id', requireAuth, async (req, res) => {
  const { title, url, icon, position, active } = req.body;
  const { id } = req.params;

  try {
    // Check if link exists
    const existingLink = await db.get('SELECT * FROM links WHERE id = ?', [id]);
    if (!existingLink) {
      return res.status(404).json({ error: 'Link not found' });
    }

    await db.run(
      `UPDATE links
       SET title = ?, url = ?, icon = ?, position = ?, active = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title !== undefined ? title : existingLink.title,
        url !== undefined ? url : existingLink.url,
        icon !== undefined ? icon : existingLink.icon,
        position !== undefined ? position : existingLink.position,
        active !== undefined ? active : existingLink.active,
        id
      ]
    );

    const updatedLink = await db.get('SELECT * FROM links WHERE id = ?', [id]);
    res.json(updatedLink);
  } catch (error) {
    console.error('Error updating link:', error);
    res.status(500).json({ error: 'Failed to update link' });
  }
});

// Delete a link
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const result = await db.run('DELETE FROM links WHERE id = ?', [req.params.id]);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }

    res.json({ message: 'Link deleted successfully' });
  } catch (error) {
    console.error('Error deleting link:', error);
    res.status(500).json({ error: 'Failed to delete link' });
  }
});

// Track link click and redirect
router.get('/:id/click', async (req, res) => {
  const { id } = req.params;

  try {
    const link = await db.get('SELECT * FROM links WHERE id = ? AND active = 1', [id]);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Record the click
    await db.run(
      'INSERT INTO analytics (link_id, user_agent, ip_address, referer) VALUES (?, ?, ?, ?)',
      [
        id,
        req.headers['user-agent'] || null,
        req.ip || req.connection.remoteAddress || null,
        req.headers['referer'] || null
      ]
    );

    // Redirect to the actual URL
    res.redirect(link.url);
  } catch (error) {
    console.error('Error tracking click:', error);
    res.status(500).json({ error: 'Failed to track click' });
  }
});

module.exports = router;
