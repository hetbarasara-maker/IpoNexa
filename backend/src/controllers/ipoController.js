const Ipo = require('../models/Ipo');

/**
 * GET /api/ipos
 * Supports filtering by status, category (Mainboard/SME), and search query.
 */
exports.getIpos = async (req, res) => {
  try {
    const { status, category, search } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ companyName: regex }, { sector: regex }, { symbol: regex }];
    }

    const ipos = await Ipo.find(filter).sort({ createdAt: -1 });
    res.json({ count: ipos.length, ipos });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET /api/ipos/summary
 * Aggregated metrics for the Fintech Dashboard KPIs and overview charts.
 */
exports.getDashboardSummary = async (req, res) => {
  try {
    const allIpos = await Ipo.find({});

    const openIpos = allIpos.filter((i) => i.status === 'Open');
    const upcomingIpos = allIpos.filter((i) => i.status === 'Upcoming');
    const closedIpos = allIpos.filter((i) => i.status === 'Closed');
    const listedIpos = allIpos.filter((i) => i.status === 'Listed');

    const activeWithGmp = allIpos.filter((i) => i.status !== 'Listed' && i.gmp?.estimatedGainPercent);
    const avgExpectedGain = activeWithGmp.length
      ? Number(
          (
            activeWithGmp.reduce((sum, i) => sum + (i.gmp.estimatedGainPercent || 0), 0) /
            activeWithGmp.length
          ).toFixed(2)
        )
      : 0;

    const avgListingGain = listedIpos.length
      ? Number(
          (
            listedIpos.reduce((sum, i) => sum + (i.listingPerformance?.listingGainPercent || 0), 0) /
            listedIpos.length
          ).toFixed(2)
        )
      : 0;

    const positiveListings = listedIpos.filter(
      (i) => (i.listingPerformance?.listingGainPercent || 0) >= 0
    ).length;

    res.json({
      counts: {
        total: allIpos.length,
        open: openIpos.length,
        upcoming: upcomingIpos.length,
        closed: closedIpos.length,
        listed: listedIpos.length,
        mainboard: allIpos.filter((i) => i.category === 'Mainboard').length,
        sme: allIpos.filter((i) => i.category === 'SME').length,
      },
      metrics: {
        avgExpectedGain,
        avgListingGain,
        positiveListingRate: listedIpos.length
          ? Math.round((positiveListings / listedIpos.length) * 100)
          : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET /api/ipos/:slug
 */
exports.getIpoBySlug = async (req, res) => {
  try {
    const ipo = await Ipo.findOne({ slug: req.params.slug });
    if (!ipo) {
      return res.status(404).json({ message: 'IPO not found' });
    }
    res.json({ ipo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * POST /api/ipos (Admin)
 */
exports.createIpo = async (req, res) => {
  try {
    const ipo = await Ipo.create(req.body);
    res.status(201).json({ ipo });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/**
 * PUT /api/ipos/:id (Admin)
 */
exports.updateIpo = async (req, res) => {
  try {
    const ipo = await Ipo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!ipo) {
      return res.status(404).json({ message: 'IPO not found' });
    }
    res.json({ ipo });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/**
 * POST /api/ipos/allotment/check
 * Returns registrar details, official allotment portal link, and simulated status check
 * (since live registrar portals require direct user interaction/CAPTCHA on the registrar site).
 */
exports.checkAllotment = async (req, res) => {
  try {
    const { slug, searchBy, identifier } = req.body;
    if (!slug || !identifier) {
      return res.status(400).json({ message: 'IPO and PAN/Application/DP ID are required' });
    }

    const ipo = await Ipo.findOne({ slug });
    if (!ipo) {
      return res.status(404).json({ message: 'Selected IPO not found' });
    }

    const normalizedId = identifier.trim().toUpperCase();
    // Deterministic demo result based on identifier hash so the user can test allotment UI
    const charSum = normalizedId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const isAllotted = ipo.allotment.isAllotmentOut ? charSum % 2 === 0 : null;

    res.json({
      companyName: ipo.companyName,
      category: ipo.category,
      searchBy: searchBy || 'PAN',
      identifier: normalizedId,
      isAllotmentOut: ipo.allotment.isAllotmentOut,
      status:
        isAllotted === null
          ? 'PENDING'
          : isAllotted
            ? 'ALLOTTED'
            : 'NOT_ALLOTTED',
      sharesAllotted: isAllotted ? ipo.lotSize : 0,
      registrar: {
        name: ipo.allotment.registrarName,
        email: ipo.allotment.registrarEmail,
        phone: ipo.allotment.registrarPhone,
        officialStatusUrl: ipo.allotment.officialStatusUrl,
      },
      note: ipo.allotment.isAllotmentOut
        ? 'Demo preview generated. Always verify final allotment on the official registrar portal link below.'
        : `Allotment for ${ipo.companyName} is scheduled for ${ipo.dates.allotmentDate}.`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
