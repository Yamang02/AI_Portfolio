# Aggregate Data Files

These files contain only privacy-safe aggregate measurements for the 2026-11-27 audit. No raw requests, URLs, credentials, project IDs, resource IDs, bucket names, or user identifiers are included.

- Billing CSV columns state the period/window, category, currency, gross, credits, and net values. GCP daily data is filtered to this GCP project and dates are usage dates in UTC; GCP invoice-month totals use `invoice.month`. AWS dates/amounts are Cost Explorer aggregation periods in USD.
- AWS daily rows include the Cost Explorer `Estimated` flag; values after 2026-11-01 were estimated at collection time.
- Cloud Run request counts are Monitoring aligned values in UTC. Endpoint routes are safe templates and omit query strings and raw URLs.
- The JSON records sampling windows, units, counts, source methods, and metric semantics. It is not an export of provider resource configuration.
