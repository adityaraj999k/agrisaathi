import { getDashboardSummary } from '../services/dashboardService.js';

export async function summary(req, res, next) {
  try {
    const data = await getDashboardSummary(req.user);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function farmReport(req, res, next) {
  try {
    const data = await getDashboardSummary(req.user);
    res.json({
      generatedAt: new Date().toISOString(),
      platform: 'AgriSaathi — Smart Agriculture Decision Support',
      disclaimer:
        'All crop yield, revenue, and fertilizer figures are advisory estimates based on user inputs and curated reference baselines. Consult local agronomists before making major input purchases.',
      report: data,
    });
  } catch (err) {
    next(err);
  }
}
