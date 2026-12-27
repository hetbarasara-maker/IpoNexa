const mongoose = require('mongoose');

const gmpHistorySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    gmp: { type: Number, required: true },
    expectedListingPrice: { type: Number, required: true },
    estimatedGainPercent: { type: Number, required: true },
  },
  { _id: false }
);

const subscriptionDaySchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    qib: { type: Number, default: 0 },
    nii: { type: Number, default: 0 },
    retail: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },
  { _id: false }
);

const ipoSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    symbol: { type: String, trim: true, uppercase: true },
    sector: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Mainboard', 'SME'],
      required: true,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Open', 'Closed', 'Listed'],
      required: true,
    },
    exchange: {
      type: [String],
      default: ['NSE', 'BSE'],
    },
    priceBand: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    lotSize: { type: Number, required: true },
    minInvestment: { type: Number, required: true },
    issueSizeCr: { type: Number, required: true },
    freshIssueCr: { type: Number, default: 0 },
    ofsCr: { type: Number, default: 0 },

    dates: {
      openDate: { type: String, required: true },
      closeDate: { type: String, required: true },
      allotmentDate: { type: String, required: true },
      refundDate: { type: String },
      creditDate: { type: String },
      listingDate: { type: String, required: true },
    },

    gmp: {
      latest: { type: Number, default: 0 },
      expectedListingPrice: { type: Number, default: 0 },
      estimatedGainPercent: { type: Number, default: 0 },
      kostak: { type: Number, default: 0 },
      subjectToSauda: { type: Number, default: 0 },
      trend: {
        type: String,
        enum: ['Bullish', 'Neutral', 'Bearish'],
        default: 'Neutral',
      },
      lastUpdated: { type: String },
      history: { type: [gmpHistorySchema], default: [] },
    },

    subscription: {
      qib: { type: Number, default: 0 },
      nii: { type: Number, default: 0 },
      retail: { type: Number, default: 0 },
      employee: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
      lastUpdated: { type: String },
      dailyBreakdown: { type: [subscriptionDaySchema], default: [] },
    },

    allotment: {
      registrarName: { type: String, required: true },
      registrarEmail: { type: String },
      registrarPhone: { type: String },
      officialStatusUrl: { type: String, required: true },
      isAllotmentOut: { type: Boolean, default: false },
    },

    listingPerformance: {
      issuePrice: { type: Number },
      listingPrice: { type: Number },
      listingGainRs: { type: Number },
      listingGainPercent: { type: Number },
      cmp: { type: Number },
      currentGainPercent: { type: Number },
      dayHigh: { type: Number },
      dayLow: { type: Number },
    },

    overview: { type: String, required: true },
    objectives: { type: [String], default: [] },
    leadManagers: { type: [String], default: [] },
    financials: {
      revenueCr: { type: Number, default: 0 },
      patCr: { type: Number, default: 0 },
      roePercent: { type: Number, default: 0 },
      peRatio: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

ipoSchema.index({ status: 1, category: 1 });
ipoSchema.index({ companyName: 'text', sector: 'text', symbol: 'text' });

module.exports = mongoose.model('Ipo', ipoSchema);
