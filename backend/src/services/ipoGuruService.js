const DEFAULT_BASE_URL = 'https://www.ipoguru.in/api/v2';
const DEFAULT_CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours (Free plan: 10 req/day)
const MIN_REQUEST_INTERVAL_MS = 60 * 1000; // 1 minute (Free plan: 1 req/min)

const cache = {
  list: null, // { data: NormalizedIpo[], fetchedAt: number, plan: string | null }
  listed: null, // { data: NormalizedIpo[], fetchedAt: number, plan: string | null }
  details: new Map(), // slug -> { data: NormalizedIpo, fetchedAt: number }
  inFlightList: null,
  inFlightListed: null,
  inFlightDetails: new Map(),
  lastUpstreamCallAt: 0,
};

function getConfig() {
  const apiKey = (process.env.IPOGURU_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error(
      'IPOGURU_API_KEY is not configured. Add it to backend/.env (local) or Vercel Environment Variables.'
    );
    err.statusCode = 503;
    throw err;
  }

  const baseUrl = (process.env.IPOGURU_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const ttlRaw = Number(process.env.IPOGURU_CACHE_TTL_MS);
  const cacheTtlMs = Number.isFinite(ttlRaw) && ttlRaw > 0 ? ttlRaw : DEFAULT_CACHE_TTL_MS;

  return { apiKey, baseUrl, cacheTtlMs };
}

function toNumber(val, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  const cleaned = String(val).replace(/[,₹%xX\s]/g, '').replace(/cr/i, '');
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : fallback;
}

function parsePriceBand(raw) {
  if (raw && typeof raw === 'object') {
    const min = toNumber(raw.min ?? raw.low ?? raw.lower ?? raw.from, 0);
    const max = toNumber(raw.max ?? raw.high ?? raw.upper ?? raw.to, min);
    return { min, max };
  }
  if (typeof raw === 'string' && raw.trim()) {
    const parts = raw.match(/\d+(?:\.\d+)?/g);
    if (parts && parts.length >= 2) {
      return { min: Number(parts[0]), max: Number(parts[1]) };
    }
    if (parts && parts.length === 1) {
      const n = Number(parts[0]);
      return { min: n, max: n };
    }
  }
  const n = toNumber(raw, 0);
  return { min: n, max: n };
}

function normalizeStatus(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('open') || s.includes('live')) return 'Open';
  if (s.includes('upcom') || s.includes('announce') || s.includes('forthcom')) return 'Upcoming';
  if (s.includes('list')) return 'Listed';
  if (s.includes('close') || s.includes('allot')) return 'Closed';
  return 'Upcoming';
}

function normalizeCategory(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('sme')) return 'SME';
  return 'Mainboard';
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeGmp(raw, upperPrice) {
  const gmpObj = raw && typeof raw === 'object' ? raw : {};
  const latest = toNumber(
    gmpObj.price ?? gmpObj.latest ?? gmpObj.current ?? gmpObj.gmp ?? raw,
    0
  );
  const expectedListingPrice = toNumber(
    gmpObj.estimated_listing_price ?? gmpObj.expectedListingPrice ?? gmpObj.est_listing_price,
    upperPrice > 0 ? upperPrice + latest : latest
  );
  const estimatedGainPercent = toNumber(
    gmpObj.percentage ?? gmpObj.estimatedGainPercent ?? gmpObj.gain_percent,
    upperPrice > 0 ? Number(((latest / upperPrice) * 100).toFixed(2)) : 0
  );

  let trend = 'Neutral';
  if (estimatedGainPercent > 5) trend = 'Bullish';
  else if (estimatedGainPercent < 0) trend = 'Bearish';

  const rawHistory = Array.isArray(gmpObj.history) ? gmpObj.history : [];
  const history = rawHistory.map((h) => {
    const hGmp = toNumber(h.gmp ?? h.price, 0);
    const hEst = toNumber(h.estimated_listing_price ?? h.expectedListingPrice, upperPrice + hGmp);
    const hPct = toNumber(
      h.percentage ?? h.estimatedGainPercent,
      upperPrice > 0 ? Number(((hGmp / upperPrice) * 100).toFixed(2)) : 0
    );
    return {
      date: h.date || h.updated_at || '',
      gmp: hGmp,
      expectedListingPrice: hEst,
      estimatedGainPercent: hPct,
    };
  });

  return {
    latest,
    expectedListingPrice,
    estimatedGainPercent,
    kostak: toNumber(gmpObj.kostak, 0),
    subjectToSauda: toNumber(gmpObj.subject_to_sauda ?? gmpObj.subjectToSauda, 0),
    trend,
    lastUpdated: gmpObj.updated_at_label || gmpObj.updated_at || gmpObj.lastUpdated || '',
    history,
  };
}

function normalizeSubscription(item) {
  const sub =
    (item.subscription_summary && typeof item.subscription_summary === 'object'
      ? item.subscription_summary
      : null) ||
    (item.subscription && typeof item.subscription === 'object' ? item.subscription : null) ||
    {};

  const qib = toNumber(sub.qib ?? item.subscription_qib, 0);
  const nii = toNumber(sub.nii ?? sub.hni ?? item.subscription_nii, 0);
  const retail = toNumber(sub.retail ?? sub.rii ?? item.subscription_retail, 0);
  const employee = toNumber(sub.employee ?? item.subscription_employee, 0);
  const total = toNumber(sub.total ?? item.subscription_total ?? item.total_subscription, 0);

  const rawDaily = Array.isArray(sub.daily_breakdown ?? sub.dailyBreakdown)
    ? sub.daily_breakdown ?? sub.dailyBreakdown
    : [];

  return {
    qib,
    nii,
    retail,
    employee,
    total,
    lastUpdated: sub.updated_at_label || sub.updated_at || item.updated_at || '',
    dailyBreakdown: rawDaily.map((d, idx) => ({
      day: d.day || `Day ${idx + 1}`,
      qib: toNumber(d.qib, 0),
      nii: toNumber(d.nii ?? d.hni, 0),
      retail: toNumber(d.retail ?? d.rii, 0),
      total: toNumber(d.total, 0),
    })),
  };
}

function normalizeIpo(raw) {
  const companyName = raw.name || raw.companyName || raw.company_name || 'Unknown IPO';
  const slug = raw.slug || slugify(companyName);
  const priceBand = parsePriceBand(raw.price_band ?? raw.priceBand);
  const upperPrice = priceBand.max || priceBand.min || 0;
  const lotSize = toNumber(raw.lot_size ?? raw.lotSize, 0);
  const minInvestment = toNumber(
    raw.min_investment ?? raw.minInvestment,
    lotSize > 0 && upperPrice > 0 ? lotSize * upperPrice : 0
  );

  const timeline = raw.timeline && typeof raw.timeline === 'object' ? raw.timeline : {};
  const dates = {
    openDate: timeline.open_date || raw.open_date || raw.openDate || 'TBA',
    closeDate: timeline.close_date || raw.close_date || raw.closeDate || 'TBA',
    allotmentDate: timeline.allotment_date || raw.allotment_date || raw.allotmentDate || 'TBA',
    refundDate: timeline.refund_date || raw.refund_date || raw.refundDate || 'TBA',
    creditDate: timeline.credit_date || raw.credit_date || raw.creditDate || 'TBA',
    listingDate: timeline.listing_date || raw.listing_date || raw.listingDate || 'TBA',
  };

  const status = normalizeStatus(raw.status);
  const category = normalizeCategory(raw.type ?? raw.category);
  const registrarObj = raw.registrar && typeof raw.registrar === 'object' ? raw.registrar : {};
  const allotmentObj = raw.allotment && typeof raw.allotment === 'object' ? raw.allotment : {};

  const exchangeRaw = raw.exchange ?? raw.exchanges;
  const exchange = Array.isArray(exchangeRaw)
    ? exchangeRaw
    : typeof exchangeRaw === 'string' && exchangeRaw.trim()
      ? exchangeRaw.split(/[,/|\s]+/).filter(Boolean)
      : category === 'SME'
        ? ['NSE SME']
        : ['NSE', 'BSE'];

  const listingRaw =
    raw.listing_performance || raw.listingPerformance || raw.listing || {};
  const issuePrice = toNumber(listingRaw.issue_price ?? listingRaw.issuePrice, upperPrice);
  const listingPrice = toNumber(
    listingRaw.listing_price ?? listingRaw.listingPrice ?? raw.listing_price,
    0
  );
  const listingGainRs =
    listingPrice > 0 && issuePrice > 0 ? Number((listingPrice - issuePrice).toFixed(2)) : 0;
  const listingGainPercent = toNumber(
    listingRaw.listing_gain_percent ?? listingRaw.listingGainPercent,
    listingPrice > 0 && issuePrice > 0
      ? Number((((listingPrice - issuePrice) / issuePrice) * 100).toFixed(2))
      : 0
  );
  const cmp = toNumber(listingRaw.cmp ?? raw.cmp, listingPrice);
  const currentGainPercent = toNumber(
    listingRaw.current_gain_percent ?? listingRaw.currentGainPercent,
    cmp > 0 && issuePrice > 0 ? Number((((cmp - issuePrice) / issuePrice) * 100).toFixed(2)) : 0
  );

  const financialsRaw = raw.financials && typeof raw.financials === 'object' ? raw.financials : {};
  const logoCandidate =
    raw.logo_url ||
    raw.logoUrl ||
    raw.company_logo ||
    raw.logo ||
    raw.image_url ||
    raw.image ||
    raw.icon ||
    raw.branding?.logo ||
    raw.company?.logo_url ||
    raw.company?.logo ||
    '';
  const logoUrl =
    typeof logoCandidate === 'string' && /^https?:\/\//i.test(logoCandidate.trim())
      ? logoCandidate.trim()
      : '';

  return {
    _id: slug,
    companyName,
    slug,
    logoUrl,
    symbol: (raw.symbol || raw.ticker || slug.slice(0, 8)).toUpperCase(),
    sector: raw.sector || raw.industry || category,
    category,
    status,
    exchange,
    priceBand,
    lotSize,
    minInvestment,
    issueSizeCr: toNumber(raw.issue_size_cr ?? raw.issue_size ?? raw.issueSizeCr, 0),
    freshIssueCr: toNumber(raw.fresh_issue_cr ?? raw.fresh_issue ?? raw.freshIssueCr, 0),
    ofsCr: toNumber(raw.ofs_cr ?? raw.ofs ?? raw.ofsCr, 0),
    dates,
    gmp: normalizeGmp(raw.gmp ?? raw.gmp_summary, upperPrice),
    subscription: normalizeSubscription(raw),
    allotment: {
      registrarName:
        registrarObj.name ||
        allotmentObj.registrar_name ||
        raw.registrar_name ||
        (typeof raw.registrar === 'string' ? raw.registrar : 'Official Registrar'),
      registrarEmail: registrarObj.email || allotmentObj.registrar_email || '',
      registrarPhone: registrarObj.phone || allotmentObj.registrar_phone || '',
      officialStatusUrl:
        allotmentObj.official_url ||
        allotmentObj.url ||
        registrarObj.url ||
        raw.allotment_url ||
        'https://www.ipoguru.in/',
      isAllotmentOut: Boolean(
        allotmentObj.is_out ?? allotmentObj.isAllotmentOut ?? status === 'Listed'
      ),
    },
    listingPerformance:
      listingPrice > 0 || status === 'Listed'
        ? {
            issuePrice,
            listingPrice,
            listingGainRs,
            listingGainPercent,
            cmp,
            currentGainPercent,
            dayHigh: toNumber(listingRaw.day_high ?? listingRaw.dayHigh, cmp),
            dayLow: toNumber(listingRaw.day_low ?? listingRaw.dayLow, cmp),
          }
        : undefined,
    overview:
      raw.overview ||
      raw.description ||
      raw.about ||
      `${companyName} (${category}) IPO tracked live via IPO Guru API.`,
    objectives: Array.isArray(raw.objectives) ? raw.objectives : [],
    leadManagers: Array.isArray(raw.lead_managers ?? raw.leadManagers)
      ? raw.lead_managers ?? raw.leadManagers
      : [],
    financials: {
      revenueCr: toNumber(financialsRaw.revenue_cr ?? financialsRaw.revenueCr, 0),
      patCr: toNumber(financialsRaw.pat_cr ?? financialsRaw.patCr, 0),
      roePercent: toNumber(financialsRaw.roe_percent ?? financialsRaw.roePercent, 0),
      peRatio: toNumber(financialsRaw.pe_ratio ?? financialsRaw.peRatio, 0),
    },
    source: 'ipoguru',
  };
}

async function fetchFromIpoGuru(path, apiKey, baseUrl) {
  const url = `${baseUrl}${path}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'X-API-KEY': apiKey,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    let message = `IPO Guru API returned HTTP ${response.status}`;
    try {
      const body = await response.json();
      if (body && (body.message || body.error)) {
        message = `IPO Guru API error (${response.status}): ${body.message || body.error}`;
      }
    } catch {
      // Ignore non-JSON error body
    }
    const err = new Error(message);
    err.statusCode = response.status === 401 || response.status === 403 ? 401 : response.status === 429 ? 429 : 502;
    throw err;
  }

  return response.json();
}

/**
 * Fetches the full IPO list from IPO Guru API with caching to respect Free tier limits
 * (10 requests/day, 1 request/minute). Never falls back to mock or seed data.
 */
async function getAllIpos({ forceRefresh = false } = {}) {
  const { apiKey, baseUrl, cacheTtlMs } = getConfig();
  const now = Date.now();

  if (!forceRefresh && cache.list && now - cache.list.fetchedAt < cacheTtlMs) {
    return { ipos: cache.list.data, plan: cache.list.plan, cached: true };
  }

  // Respect 1 req/minute rate limit if we already have cached data
  if (cache.list && now - cache.lastUpstreamCallAt < MIN_REQUEST_INTERVAL_MS) {
    return { ipos: cache.list.data, plan: cache.list.plan, cached: true };
  }

  if (cache.inFlightList) {
    return cache.inFlightList;
  }

  cache.inFlightList = (async () => {
    try {
      cache.lastUpstreamCallAt = Date.now();
      const payload = await fetchFromIpoGuru('/ipos', apiKey, baseUrl);
      const rawItems = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.ipos)
          ? payload.ipos
          : Array.isArray(payload)
            ? payload
            : [];

      const normalized = rawItems.map(normalizeIpo);
      cache.list = {
        data: normalized,
        plan: payload?.plan || null,
        fetchedAt: Date.now(),
      };
      return { ipos: normalized, plan: cache.list.plan, cached: false };
    } catch (error) {
      // If upstream temporarily rate-limits (429) and we already fetched valid data with this key, serve it
      if (cache.list && error.statusCode === 429) {
        return { ipos: cache.list.data, plan: cache.list.plan, cached: true, rateLimited: true };
      }
      throw error;
    } finally {
      cache.inFlightList = null;
    }
  })();

  return cache.inFlightList;
}

function mergeIpoData(base, detail) {
  if (!base) return detail;
  if (!detail) return base;

  const pickStr = (d, b, fallback = 'TBA') =>
    d && d !== 'Unknown IPO' && d !== 'TBA' ? d : b && b !== 'Unknown IPO' ? b : fallback;
  const pickNum = (d, b) => (d !== undefined && d !== null && Number(d) !== 0 ? d : b || 0);

  return {
    ...base,
    ...detail,
    _id: detail.slug || base.slug,
    slug: detail.slug || base.slug,
    logoUrl: detail.logoUrl || base.logoUrl || '',
    companyName: pickStr(detail.companyName, base.companyName, 'IPO'),
    symbol: detail.symbol || base.symbol,
    sector: pickStr(detail.sector, base.sector, base.category),
    priceBand: {
      min: pickNum(detail.priceBand?.min, base.priceBand?.min),
      max: pickNum(detail.priceBand?.max, base.priceBand?.max),
    },
    lotSize: pickNum(detail.lotSize, base.lotSize),
    minInvestment: pickNum(detail.minInvestment, base.minInvestment),
    issueSizeCr: pickNum(detail.issueSizeCr, base.issueSizeCr),
    freshIssueCr: pickNum(detail.freshIssueCr, base.freshIssueCr),
    ofsCr: pickNum(detail.ofsCr, base.ofsCr),
    dates: {
      openDate: pickStr(detail.dates?.openDate, base.dates?.openDate),
      closeDate: pickStr(detail.dates?.closeDate, base.dates?.closeDate),
      allotmentDate: pickStr(detail.dates?.allotmentDate, base.dates?.allotmentDate),
      refundDate: pickStr(detail.dates?.refundDate, base.dates?.refundDate),
      creditDate: pickStr(detail.dates?.creditDate, base.dates?.creditDate),
      listingDate: pickStr(detail.dates?.listingDate, base.dates?.listingDate),
    },
    gmp: {
      ...base.gmp,
      ...detail.gmp,
      latest: pickNum(detail.gmp?.latest, base.gmp?.latest),
      expectedListingPrice: pickNum(
        detail.gmp?.expectedListingPrice,
        base.gmp?.expectedListingPrice
      ),
      estimatedGainPercent: pickNum(
        detail.gmp?.estimatedGainPercent,
        base.gmp?.estimatedGainPercent
      ),
      history:
        detail.gmp?.history && detail.gmp.history.length > 0
          ? detail.gmp.history
          : base.gmp?.history || [],
    },
    subscription: {
      ...base.subscription,
      ...detail.subscription,
      qib: pickNum(detail.subscription?.qib, base.subscription?.qib),
      nii: pickNum(detail.subscription?.nii, base.subscription?.nii),
      retail: pickNum(detail.subscription?.retail, base.subscription?.retail),
      employee: pickNum(detail.subscription?.employee, base.subscription?.employee),
      total: pickNum(detail.subscription?.total, base.subscription?.total),
      dailyBreakdown:
        detail.subscription?.dailyBreakdown && detail.subscription.dailyBreakdown.length > 0
          ? detail.subscription.dailyBreakdown
          : base.subscription?.dailyBreakdown || [],
    },
    allotment: {
      ...base.allotment,
      ...detail.allotment,
      registrarName: pickStr(
        detail.allotment?.registrarName,
        base.allotment?.registrarName,
        'Official Registrar'
      ),
      officialStatusUrl:
        detail.allotment?.officialStatusUrl &&
        detail.allotment.officialStatusUrl !== 'https://www.ipoguru.in/'
          ? detail.allotment.officialStatusUrl
          : base.allotment?.officialStatusUrl || 'https://www.ipoguru.in/',
    },
    overview:
      detail.overview && !detail.overview.includes('tracked live via IPO Guru API')
        ? detail.overview
        : base.overview,
    objectives:
      detail.objectives && detail.objectives.length > 0 ? detail.objectives : base.objectives || [],
    leadManagers:
      detail.leadManagers && detail.leadManagers.length > 0
        ? detail.leadManagers
        : base.leadManagers || [],
    financials: {
      revenueCr: pickNum(detail.financials?.revenueCr, base.financials?.revenueCr),
      patCr: pickNum(detail.financials?.patCr, base.financials?.patCr),
      roePercent: pickNum(detail.financials?.roePercent, base.financials?.roePercent),
      peRatio: pickNum(detail.financials?.peRatio, base.financials?.peRatio),
    },
    listingPerformance: detail.listingPerformance || base.listingPerformance,
    source: 'ipoguru',
  };
}

/**
 * Fetches a single IPO by slug. Checks the cached list first to preserve Free tier quota.
 * Always merges detail data onto the list item and gracefully returns the list item if
 * the detail endpoint is rate-limited, unavailable, or returns an unexpected shape.
 */
async function getIpoBySlug(slug) {
  const { apiKey, baseUrl, cacheTtlMs } = getConfig();
  const normalizedSlug = String(slug || '').trim().toLowerCase();
  const now = Date.now();

  const cachedDetail = cache.details.get(normalizedSlug);
  if (cachedDetail && now - cachedDetail.fetchedAt < cacheTtlMs) {
    return cachedDetail.data;
  }

  // First try the list cache and listed cache (zero extra API call if already loaded)
  const { ipos } = await getAllIpos();
  const pool = cache.listed?.data ? [...ipos, ...cache.listed.data] : ipos;
  const fromList = pool.find(
    (item) =>
      String(item.slug || '').toLowerCase() === normalizedSlug ||
      slugify(item.companyName) === normalizedSlug
  );

  // If rate-limit window is active, return the list entry immediately
  if (fromList && Date.now() - cache.lastUpstreamCallAt < MIN_REQUEST_INTERVAL_MS) {
    return fromList;
  }

  if (cache.inFlightDetails.has(normalizedSlug)) {
    return cache.inFlightDetails.get(normalizedSlug);
  }

  const promise = (async () => {
    try {
      cache.lastUpstreamCallAt = Date.now();
      const payload = await fetchFromIpoGuru(
        `/ipos/${encodeURIComponent(normalizedSlug)}`,
        apiKey,
        baseUrl
      );

      // Handle both { data: { ... } } and sibling-key detail payloads like { data: {...}, timeline, gmp }
      const nested =
        payload?.data && typeof payload.data === 'object' && !Array.isArray(payload.data)
          ? payload.data
          : payload?.ipo && typeof payload.ipo === 'object'
            ? payload.ipo
            : null;

      const raw = nested
        ? {
            ...payload,
            ...nested,
            timeline: nested.timeline || payload.timeline,
            gmp: nested.gmp || payload.gmp,
            subscription_summary: nested.subscription_summary || payload.subscription_summary,
            subscription: nested.subscription || payload.subscription,
            registrar: nested.registrar || payload.registrar,
            financials: nested.financials || payload.financials,
          }
        : payload && typeof payload === 'object' && (payload.name || payload.companyName || payload.slug)
          ? payload
          : null;

      if (!raw) {
        return fromList || null;
      }

      const normalized = mergeIpoData(fromList, normalizeIpo(raw));
      cache.details.set(normalizedSlug, { data: normalized, fetchedAt: Date.now() });
      return normalized;
    } catch (error) {
      // If we already have real data for this IPO from the IPO Guru list call, keep showing it
      if (fromList) {
        return fromList;
      }
      if (error.message && error.message.includes('404')) {
        return null;
      }
      throw error;
    } finally {
      cache.inFlightDetails.delete(normalizedSlug);
    }
  })();

  cache.inFlightDetails.set(normalizedSlug, promise);
  return promise;
}

/**
 * Fetches listed IPOs specifically from /api/v2/ipos?status=listed.
 * Separate cache to preserve Free tier quota (10 req/day, 1 req/min).
 */
async function getListedIpos({ forceRefresh = false } = {}) {
  const { apiKey, baseUrl, cacheTtlMs } = getConfig();
  const now = Date.now();

  if (!forceRefresh && cache.listed && now - cache.listed.fetchedAt < cacheTtlMs) {
    return { ipos: cache.listed.data, plan: cache.listed.plan, cached: true };
  }

  // If the main list already contains listed IPOs, reuse them without an extra upstream call
  if (!forceRefresh && cache.list) {
    const fromMain = cache.list.data.filter((i) => i.status === 'Listed');
    if (fromMain.length > 0) {
      return { ipos: fromMain, plan: cache.list.plan, cached: true };
    }
  }

  // Respect 1 req/minute rate limit
  if (now - cache.lastUpstreamCallAt < MIN_REQUEST_INTERVAL_MS) {
    if (cache.listed) {
      return { ipos: cache.listed.data, plan: cache.listed.plan, cached: true, rateLimited: true };
    }
    const waitSec = Math.ceil((MIN_REQUEST_INTERVAL_MS - (now - cache.lastUpstreamCallAt)) / 1000);
    const err = new Error(
      `IPO Guru Free plan allows 1 request/minute. Please wait ${waitSec}s and click Retry to load Listed IPOs.`
    );
    err.statusCode = 429;
    throw err;
  }

  if (cache.inFlightListed) {
    return cache.inFlightListed;
  }

  cache.inFlightListed = (async () => {
    try {
      cache.lastUpstreamCallAt = Date.now();
      const payload = await fetchFromIpoGuru('/ipos?status=listed', apiKey, baseUrl);
      const rawItems = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.ipos)
          ? payload.ipos
          : Array.isArray(payload)
            ? payload
            : [];

      const normalized = rawItems.map((item) => {
        const mapped = normalizeIpo(item);
        return { ...mapped, status: 'Listed' };
      });

      cache.listed = {
        data: normalized,
        plan: payload?.plan || null,
        fetchedAt: Date.now(),
      };
      return { ipos: normalized, plan: cache.listed.plan, cached: false };
    } catch (error) {
      if (cache.listed && error.statusCode === 429) {
        return { ipos: cache.listed.data, plan: cache.listed.plan, cached: true, rateLimited: true };
      }
      throw error;
    } finally {
      cache.inFlightListed = null;
    }
  })();

  return cache.inFlightListed;
}

module.exports = {
  getAllIpos,
  getListedIpos,
  getIpoBySlug,
};
