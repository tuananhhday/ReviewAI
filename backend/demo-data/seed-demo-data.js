const fs = require('fs');
const path = require('path');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3005';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@ai20k.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '123456';
const stamp = Date.now();

let token = '';

async function request(label, method, urlPath, body) {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${urlPath}`, options);
  const text = await response.text();

  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  const ok = response.status >= 200 && response.status < 300;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label} -> ${response.status}`);

  if (!ok) {
    console.error(JSON.stringify(data, null, 2));
    throw new Error(`${label} failed`);
  }

  return data;
}

function loadDemoReviews(hotelId, platformId) {
  const samplePath = path.join(__dirname, 'reviews_sample.json');
  const reviews = JSON.parse(fs.readFileSync(samplePath, 'utf8'));

  return reviews.map((review) => ({
    ...review,
    hotelId,
    platformId,
    externalReviewId: `${review.externalReviewId}-${stamp}`,
  }));
}

async function main() {
  console.log(`Seeding demo data into ${BASE_URL}`);

  const login = await request('login', 'POST', '/api/auth/login', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });

  token = login.accessToken;

  const organization = await request('organization', 'POST', '/api/organizations', {
    name: `AI20K Demo Hotel Group ${stamp}`,
    plan: 'pro',
    status: 'active',
  });

  const hotel = await request('hotel', 'POST', '/api/hotels', {
    organizationId: organization.id,
    name: `AI20K Seaside Demo Hotel ${stamp}`,
    address: '123 Vo Nguyen Giap, Son Tra',
    city: 'Da Nang',
    country: 'Vietnam',
    starRating: 5,
    description: 'Demo hotel for the MVP review intelligence backend.',
    status: 'active',
  });

  const platform = await request('platform', 'POST', '/api/platforms', {
    name: `Google Maps Demo ${stamp}`,
    baseUrl: 'https://maps.google.com',
    platformType: 'review_platform',
    ratingScaleMin: '1.00',
    ratingScaleMax: '5.00',
    isActive: true,
  });

  const competitors = [
    {
      hotelId: hotel.id,
      competitorName: 'Ocean Pearl Competitor Hotel',
      address: 'Vo Nguyen Giap, Son Tra',
      city: 'Da Nang',
      country: 'Vietnam',
      starRating: 5,
      profileUrl: 'https://demo.local/competitors/ocean-pearl',
      note: 'Direct beach resort competitor.',
    },
    {
      hotelId: hotel.id,
      competitorName: 'Golden Bay Business Hotel',
      address: 'Bach Dang, Hai Chau',
      city: 'Da Nang',
      country: 'Vietnam',
      starRating: 4,
      profileUrl: 'https://demo.local/competitors/golden-bay',
      note: 'City center business competitor.',
    },
    {
      hotelId: hotel.id,
      competitorName: 'Lotus Riverside Hotel',
      address: 'Tran Hung Dao, Son Tra',
      city: 'Da Nang',
      country: 'Vietnam',
      starRating: 4,
      profileUrl: 'https://demo.local/competitors/lotus-riverside',
      note: 'Value-focused competitor.',
    },
  ];

  const createdCompetitors = [];
  for (const competitor of competitors) {
    createdCompetitors.push(
      await request(`competitor:${competitor.competitorName}`, 'POST', '/api/competitors', competitor),
    );
  }

  const reviews = loadDemoReviews(hotel.id, platform.id);
  const upload = await request('upload reviews json-body', 'POST', '/api/uploads/reviews/json-body', reviews);

  const pipeline = await request('run pipeline', 'POST', `/api/pipeline/hotels/${hotel.id}/run`);
  const dashboard = await request('dashboard', 'GET', `/api/dashboard/hotels/${hotel.id}`);
  const trends = await request('dashboard trends', 'GET', `/api/dashboard/hotels/${hotel.id}/trends`);
  const issues = await request('issues', 'GET', `/api/issues/hotels/${hotel.id}`);
  const recommendations = await request(
    'recommendations',
    'GET',
    `/api/recommendations/hotels/${hotel.id}`,
  );
  const insights = await request('insights', 'GET', `/api/insights/hotels/${hotel.id}`);
  const reports = await request('dashboard reports', 'GET', `/api/dashboard-reports/hotels/${hotel.id}`);
  const chat = await request('chat ask', 'POST', `/api/chat/hotels/${hotel.id}/ask`, {
    question: 'Tinh hinh khach san hien tai the nao, van de nao can uu tien?',
  });

  const summary = {
    baseUrl: BASE_URL,
    organizationId: organization.id,
    hotelId: hotel.id,
    platformId: platform.id,
    competitorIds: createdCompetitors.map((item) => item.id),
    importBatchId: upload.importBatchId,
    importedReviews: upload.importedCount,
    failedReviews: upload.failedCount,
    pipelineSteps: Array.isArray(pipeline.steps) ? pipeline.steps.length : null,
    dashboardKeys: Object.keys(dashboard || {}).length,
    trendPoints: Array.isArray(trends) ? trends.length : trends.trends?.length,
    issueCount: Array.isArray(issues) ? issues.length : issues.items?.length,
    recommendationCount: Array.isArray(recommendations)
      ? recommendations.length
      : recommendations.items?.length,
    insightCount: Array.isArray(insights) ? insights.length : insights.items?.length,
    reportCount: Array.isArray(reports) ? reports.length : reports.items?.length,
    chatPreview: chat?.answer ? String(chat.answer).slice(0, 180) : null,
    endpoints: {
      dashboard: `/api/dashboard/hotels/${hotel.id}`,
      trends: `/api/dashboard/hotels/${hotel.id}/trends`,
      issues: `/api/issues/hotels/${hotel.id}`,
      recommendations: `/api/recommendations/hotels/${hotel.id}`,
      insights: `/api/insights/hotels/${hotel.id}`,
      reports: `/api/dashboard-reports/hotels/${hotel.id}`,
      chat: `/api/chat/hotels/${hotel.id}/ask`,
    },
  };

  const resultPath = path.join(__dirname, 'last-seed-result.json');

  console.log('\nDemo data connected successfully.');
  console.log(JSON.stringify(summary, null, 2));

  try {
    fs.writeFileSync(resultPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
    console.log(`\nSaved summary: ${resultPath}`);
  } catch (error) {
    console.warn(`\nCould not save summary file: ${error.message}`);
  }
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
