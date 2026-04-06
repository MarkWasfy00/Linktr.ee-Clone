const express = require('express');
const router = express.Router();
const db = require('../database');
const { requireAuth } = require('../auth');

// Track page view
router.post('/pageview', async (req, res) => {
  try {
    await db.run(
      'INSERT INTO page_views (user_agent, ip_address, referer) VALUES (?, ?, ?)',
      [
        req.headers['user-agent'] || null,
        req.ip || req.connection.remoteAddress || null,
        req.headers['referer'] || null
      ]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error tracking page view:', error);
    res.status(500).json({ error: 'Failed to track page view' });
  }
});

// Get overall statistics
router.get('/stats', requireAuth, async (req, res) => {
  try {
    // Total clicks
    const totalClicks = await db.get(
      'SELECT COUNT(*) as count FROM analytics'
    );

    // Total page views
    const totalPageViews = await db.get(
      'SELECT COUNT(*) as count FROM page_views'
    );

    // Total active links
    const totalLinks = await db.get(
      'SELECT COUNT(*) as count FROM links WHERE active = 1'
    );

    // Clicks today
    const clicksToday = await db.get(
      `SELECT COUNT(*) as count FROM analytics
       WHERE DATE(clicked_at) = DATE('now')`
    );

    // Page views today
    const pageViewsToday = await db.get(
      `SELECT COUNT(*) as count FROM page_views
       WHERE DATE(viewed_at) = DATE('now')`
    );

    res.json({
      totalClicks: totalClicks.count,
      totalPageViews: totalPageViews.count,
      totalLinks: totalLinks.count,
      clicksToday: clicksToday.count,
      pageViewsToday: pageViewsToday.count
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get click statistics per link
router.get('/links', requireAuth, async (req, res) => {
  try {
    const linkStats = await db.all(
      `SELECT
        l.id,
        l.title,
        l.url,
        COUNT(a.id) as clicks,
        MAX(a.clicked_at) as last_clicked
       FROM links l
       LEFT JOIN analytics a ON l.id = a.link_id
       GROUP BY l.id
       ORDER BY clicks DESC`
    );

    res.json(linkStats);
  } catch (error) {
    console.error('Error fetching link stats:', error);
    res.status(500).json({ error: 'Failed to fetch link statistics' });
  }
});

// Get clicks over time (last 30 days)
router.get('/timeline', requireAuth, async (req, res) => {
  try {
    const timeline = await db.all(
      `SELECT
        DATE(clicked_at) as date,
        COUNT(*) as clicks
       FROM analytics
       WHERE clicked_at >= DATE('now', '-30 days')
       GROUP BY DATE(clicked_at)
       ORDER BY date ASC`
    );

    res.json(timeline);
  } catch (error) {
    console.error('Error fetching timeline:', error);
    res.status(500).json({ error: 'Failed to fetch timeline data' });
  }
});

// Get recent clicks
router.get('/recent', requireAuth, async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;

  try {
    const recentClicks = await db.all(
      `SELECT
        a.id,
        a.clicked_at,
        a.user_agent,
        a.ip_address,
        l.title as link_title,
        l.url as link_url
       FROM analytics a
       JOIN links l ON a.link_id = l.id
       ORDER BY a.clicked_at DESC
       LIMIT ?`,
      [limit]
    );

    res.json(recentClicks);
  } catch (error) {
    console.error('Error fetching recent clicks:', error);
    res.status(500).json({ error: 'Failed to fetch recent clicks' });
  }
});

// Get analytics for a specific link
router.get('/links/:id', requireAuth, async (req, res) => {
  const { id } = req.params;

  try {
    // Total clicks for this link
    const totalClicks = await db.get(
      'SELECT COUNT(*) as count FROM analytics WHERE link_id = ?',
      [id]
    );

    // Clicks over time (last 30 days)
    const timeline = await db.all(
      `SELECT
        DATE(clicked_at) as date,
        COUNT(*) as clicks
       FROM analytics
       WHERE link_id = ? AND clicked_at >= DATE('now', '-30 days')
       GROUP BY DATE(clicked_at)
       ORDER BY date ASC`,
      [id]
    );

    // Recent clicks
    const recentClicks = await db.all(
      `SELECT clicked_at, user_agent, ip_address, referer
       FROM analytics
       WHERE link_id = ?
       ORDER BY clicked_at DESC
       LIMIT 10`,
      [id]
    );

    res.json({
      totalClicks: totalClicks.count,
      timeline,
      recentClicks
    });
  } catch (error) {
    console.error('Error fetching link analytics:', error);
    res.status(500).json({ error: 'Failed to fetch link analytics' });
  }
});

module.exports = router;
