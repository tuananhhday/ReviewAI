const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');

  if (!fs.existsSync(envPath)) {
    return;
  }

  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) {
      continue;
    }

    const [key, ...valueParts] = trimmed.split('=');
    if (!process.env[key]) {
      process.env[key] = valueParts.join('=');
    }
  }
}

async function deleteIfExists(client, tableName, whereSql, params) {
  const exists = await client.query(
    `select to_regclass($1) as table_name`,
    [`public.${tableName}`],
  );

  if (!exists.rows[0]?.table_name) {
    return 0;
  }

  const result = await client.query(`delete from ${tableName} where ${whereSql}`, params);
  return result.rowCount || 0;
}

async function main() {
  loadEnv();

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '123456',
    database: process.env.DB_DATABASE || 'ai20k_193_review_intelligence',
  });

  await client.connect();

  const counts = {};

  try {
    await client.query('begin');

    const orgRows = await client.query(`
      select id
      from organizations
      where name like 'AI20K Demo Hotel Group%'
         or name like 'Flow Org%'
    `);
    const organizationIds = orgRows.rows.map((row) => row.id);

    const hotelRows = await client.query(
      `
      select id
      from hotels
      where name like 'AI20K Seaside Demo Hotel%'
         or name like 'Flow Hotel%'
         or ($1::bigint[] <> '{}'::bigint[] and organization_id = any($1::bigint[]))
      `,
      [organizationIds],
    );
    const hotelIds = hotelRows.rows.map((row) => row.id);

    const reviewRows = await client.query(
      `
      select id
      from reviews
      where external_review_id like 'mvp-demo-%'
         or ($1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[]))
      `,
      [hotelIds],
    );
    const reviewIds = reviewRows.rows.map((row) => row.id);

    const issueRows = await client.query(
      `
      select id
      from issue_clusters
      where $1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])
      `,
      [hotelIds],
    );
    const issueIds = issueRows.rows.map((row) => row.id);

    const analysisJobRows = await client.query(
      `
      select id
      from analysis_jobs
      where $1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])
      `,
      [hotelIds],
    );
    const analysisJobIds = analysisJobRows.rows.map((row) => row.id);

    counts.review_issue_mappings = await deleteIfExists(
      client,
      'review_issue_mappings',
      `$1::bigint[] <> '{}'::bigint[] and issue_cluster_id = any($1::bigint[])`,
      [issueIds],
    );

    const reviewAspectRows = await client.query(
      `
      select id
      from review_aspects
      where $1::bigint[] <> '{}'::bigint[] and review_id = any($1::bigint[])
      `,
      [reviewIds],
    );
    const reviewAspectIds = reviewAspectRows.rows.map((row) => row.id);

    counts.sentiment_results = await deleteIfExists(
      client,
      'sentiment_results',
      `$1::bigint[] <> '{}'::bigint[] and review_aspect_id = any($1::bigint[])`,
      [reviewAspectIds],
    );
    counts.review_aspects = await deleteIfExists(
      client,
      'review_aspects',
      `$1::bigint[] <> '{}'::bigint[] and review_id = any($1::bigint[])`,
      [reviewIds],
    );
    counts.review_translations = await deleteIfExists(
      client,
      'review_translations',
      `$1::bigint[] <> '{}'::bigint[] and review_id = any($1::bigint[])`,
      [reviewIds],
    );
    counts.review_embeddings = await deleteIfExists(
      client,
      'review_embeddings',
      `$1::bigint[] <> '{}'::bigint[] and review_id = any($1::bigint[])`,
      [reviewIds],
    );
    counts.model_runs = await deleteIfExists(
      client,
      'model_runs',
      `$1::bigint[] <> '{}'::bigint[] and analysis_job_id = any($1::bigint[])`,
      [analysisJobIds],
    );
    counts.dashboard_reports = await deleteIfExists(
      client,
      'dashboard_reports',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.competitor_comparisons = await deleteIfExists(
      client,
      'competitor_comparisons',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.trend_metrics = await deleteIfExists(
      client,
      'trend_metrics',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.recommendations = await deleteIfExists(
      client,
      'recommendations',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.insights = await deleteIfExists(
      client,
      'insights',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.issue_clusters = await deleteIfExists(
      client,
      'issue_clusters',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.analysis_jobs = await deleteIfExists(
      client,
      'analysis_jobs',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.import_batches = await deleteIfExists(
      client,
      'import_batches',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.competitor_hotels = await deleteIfExists(
      client,
      'competitor_hotels',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.hotel_platform_accounts = await deleteIfExists(
      client,
      'hotel_platform_accounts',
      `$1::bigint[] <> '{}'::bigint[] and hotel_id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.reviews = await deleteIfExists(
      client,
      'reviews',
      `$1::bigint[] <> '{}'::bigint[] and id = any($1::bigint[])`,
      [reviewIds],
    );
    counts.hotels = await deleteIfExists(
      client,
      'hotels',
      `$1::bigint[] <> '{}'::bigint[] and id = any($1::bigint[])`,
      [hotelIds],
    );
    counts.organizations = await deleteIfExists(
      client,
      'organizations',
      `$1::bigint[] <> '{}'::bigint[] and id = any($1::bigint[])`,
      [organizationIds],
    );
    counts.platforms = await deleteIfExists(
      client,
      'platforms',
      `name like 'Google Maps Demo%' or name like 'Google Flow%'`,
      [],
    );

    await client.query('commit');
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    await client.end();
  }

  const resultPath = path.join(__dirname, 'last-seed-result.json');
  if (fs.existsSync(resultPath)) {
    fs.unlinkSync(resultPath);
  }

  console.log('Demo/test data cleanup completed.');
  console.log(JSON.stringify(counts, null, 2));
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
