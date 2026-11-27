# AI Portfolio 인프라 및 워크로드 감사 (2026-11-27)

## 범위와 방법

- 2026-11-27 (Asia/Seoul) 기준 읽기 전용 조사. 클라우드 설정 변경, 리소스 생성·삭제, Terraform plan/apply, 배포, 부하 테스트는 수행하지 않았다.
- 기간 통계는 각 문서에서 UTC 기준 수집 기간, 단위, 원천, 집계 방법을 밝힌다. 통화는 GCP 청구 내보내기 기준 KRW, AWS/Railway 청구 기준 USD다.
- 자격 증명, 환경변수 값, 리소스 ID/ARN, 버킷/도메인 이름, 원시 요청 URL, 개인정보는 저장하지 않았다. CSV/JSON은 식별자를 제거한 집계값만 포함한다.
- `UNKNOWN`은 이 세션에서 접근 불가하거나 근거가 부족해 단정하지 않은 값이다. 설정 한도와 측정 사용량을 구분한다.
- 이 문서는 현재 상태의 날짜 지정 참고 문서이며, 아키텍처나 프레임워크를 확정하는 설계안이 아니다.

## 주요 관측

- GCP production과 staging Cloud Run은 모두 서울(`asia-northeast3`)에서 Ready 상태였다. production Cloud SQL은 RUNNABLE, staging Cloud SQL은 STOPPED였다. 애플리케이션의 production datasource는 Cloud SQL 연결 코드를 사용한다.
- 최근 30일 GCP 청구 내보내기 순비용은 51,657 KRW (총액 58,669 KRW, 크레딧 -7,012 KRW)다. Cloud SQL은 31,566 KRW, Cloud Run은 크레딧 적용 후 17,497 KRW다.
- production Cloud Run min instance 시간은 30일 동안 약 2,592,893초로 1개 인스턴스가 거의 계속 유지된 양이다. min-instance SKU의 순비용은 약 17,375 KRW/30일이지만, 시작 지연 지표의 시간별 P95 최고값이 약 64초라 즉시 scale-to-zero를 권고하지 않는다.
- production 요청 로그 2,320건 중 200은 2,192건, 401은 83건, 500은 45건이다. staging 로그는 72건 중 5xx가 71건이며, 원인은 별도 진단 전까지 UNKNOWN이다.
- GCP production Cloud SQL CPU 시간별 평균은 7.9%, memory utilization은 수집된 모든 시간 구간에서 100%였다. 인스턴스는 `db-f1-micro`이므로 용량 축소 근거가 아니며, memory pressure와 실제 DB workload를 별도 점검해야 한다.
- Railway에는 배포 성공 상태의 PostgreSQL 서비스가 있으나 현재 Spring Boot production이 해당 DB에 연결된다는 증거는 없다. Railway 서비스 리전과 계획/용량은 UNKNOWN이다.
- Terraform 코드·원격 state와 실물 사이에 Cloud SQL, CloudFront/S3 리소스 누락이 확인됐다. 제거보다 먼저 state/import 및 소유권을 정리해야 한다.

## 보고서

1. [Infrastructure Inventory](./01-infrastructure-inventory.md)
2. [Billing Report](./02-billing-report.md)
3. [Workload Report](./03-workload-report.md)
4. [Application Dependency Report](./04-application-dependency-report.md)
5. [Migration Feasibility Report](./05-migration-feasibility-report.md)
6. [Performance Benchmark Plan](./06-performance-benchmark-plan.md)
7. [Open Issues & Decision Points](./07-open-issues-and-decision-points.md)

## 집계 데이터

- [90일 일별 GCP 청구액](./data/gcp-billing-daily-90d.csv) — 날짜 경계 부분집계 포함
- [30일 일별 AWS 청구액](./data/aws-billing-daily-30d.csv) — Cost Explorer estimated flag 포함
- [GCP 서비스/SKU 및 AWS/Railway 요약](./data/billing-service-sku.csv)
- [월별 GCP 청구 내역](./data/gcp-billing-invoice-month.csv)
- [Cloud Run 시간대별 요청량](./data/cloud-run-request-hourly-30d.csv)
- [Cloud Run 상위 endpoint 집계](./data/cloud-run-endpoint-top30d.csv)
- [워크로드 집계 JSON](./data/cloud-run-workload-summary-30d.json)

## 주요 공식 참고자료

- [Cloud Billing 표준 BigQuery 내보내기 스키마](https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery-tables/standard-usage?hl=en)
- [Cloud Run 모니터링 지표](https://docs.cloud.google.com/run/docs/monitoring), [Cloud Monitoring Cloud Run 지표 정의](https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z)
- [Cloud SQL 모니터링 지표](https://docs.cloud.google.com/monitoring/api/metrics_gcp_c)
- [Cloud Run 네트워킹 모범 사례](https://docs.cloud.google.com/run/docs/configuring/networking-best-practices)
- [Railway 리전](https://docs.railway.com/deployments/regions), [Railway 가격](https://docs.railway.com/pricing), [Railway 청구 이해](https://docs.railway.com/pricing/understanding-your-bill)
