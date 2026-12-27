const ipoGuruService = require('../services/ipoGuruService');

/**
 * GET /api/ipos
 * Strictly sourced from IPO Guru API (IPOGURU_API_KEY).
 * Supports filtering by status, category (Mainboard/SME), and search query.
 */
exports.getIpos = async (req, res) => {
  try {
    const { status, category, search } = req.query;
    const isListedRequest = status && String(status).toLowerCase() === 'listed';

    const { ipos: allIpos, plan, cached } = isListedRequest
      ? await ipoGuruService.getListedIpos()
      : await ipoGuruService.getAllIpos();

    let ipos = allIpos;

    if (status && status !== 'All') {
      ipos = ipos.filter((i) => i.status.toLowerCase() === String(status).toLowerCase());
    }
    if (category && category !== 'All') {
      ipos = ipos.filter((i) => i.category.toLowerCase() === String(category).toLowerCase());
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      ipos = ipos.filter(
        (i) =>
          (i.companyName || '').toLowerCase().includes(q) ||
          (i.sector || '').toLowerCase().includes(q) ||
          (i.symbol || '').toLowerCase().includes(q)
      );
    }

    res.json({ count: ipos.length, ipos, source: 'ipoguru', plan, cached });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

/**
 * GET /api/ipos/summary
 * Aggregated metrics for the Fintech Dashboard KPIs and overview charts.
 */
exports.getDashboardSummary = async (req, res) => {
  try {
    const { ipos: allIpos, plan, cached } = await ipoGuruService.getAllIpos();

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
      source: 'ipoguru',
      plan,
      cached,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

/**
 * GET /api/ipos/:slug
 */
exports.getIpoBySlug = async (req, res) => {
  try {
    const ipo = await ipoGuruService.getIpoBySlug(req.params.slug);
    if (!ipo) {
      return res.status(404).json({ message: 'IPO not found' });
    }
    res.json({ ipo, source: 'ipoguru' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

/**
 * POST /api/ipos (Disabled — read-only live IPO Guru API source)
 */
exports.createIpo = async (req, res) => {
  res.status(405).json({
    message: 'IPO data is read-only and sourced exclusively from the IPO Guru API.',
  });
};

/**
 * PUT /api/ipos/:id (Disabled — read-only live IPO Guru API source)
 */
exports.updateIpo = async (req, res) => {
  res.status(405).json({
    message: 'IPO data is read-only and sourced exclusively from the IPO Guru API.',
  });
};

/**
 * POST /api/ipos/allotment/check
 * Returns registrar details and official allotment portal link from IPO Guru data.
 */
exports.checkAllotment = async (req, res) => {
  try {
    const { slug, searchBy, identifier } = req.body;
    if (!slug || !identifier) {
      return res.status(400).json({ message: 'IPO and PAN/Application/DP ID are required' });
    }

    const ipo = await ipoGuruService.getIpoBySlug(slug);
    if (!ipo) {
      return res.status(404).json({ message: 'Selected IPO not found' });
    }

    const normalizedId = identifier.trim().toUpperCase();

    res.json({
      companyName: ipo.companyName,
      category: ipo.category,
      searchBy: searchBy || 'PAN',
      identifier: normalizedId,
      isAllotmentOut: ipo.allotment.isAllotmentOut,
      status: ipo.allotment.isAllotmentOut ? 'CHECK_OFFICIAL_PORTAL' : 'PENDING',
      sharesAllotted: 0,
      registrar: {
        name: ipo.allotment.registrarName,
        email: ipo.allotment.registrarEmail,
        phone: ipo.allotment.registrarPhone,
        officialStatusUrl: ipo.allotment.officialStatusUrl,
      },
      note: ipo.allotment.isAllotmentOut
        ? 'Please verify your allotment directly on the official registrar portal link below.'
        : `Allotment for ${ipo.companyName} is scheduled for ${ipo.dates.allotmentDate}.`,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
