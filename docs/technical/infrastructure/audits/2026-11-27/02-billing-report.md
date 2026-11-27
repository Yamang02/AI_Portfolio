# Billing Report

## 수집 범위와 측정 방법

- GCP: 표준 Cloud Billing BigQuery Export를 읽기 전용 SQL로 조회. Project 필터 후 `SUM(cost)`와 `SUM(credits.amount)`를 분리 집계하고, `net = cost + credits`로 계산. 통화 KRW. 집계 기준 rolling 30일(2026-10-28 10:00–2026-11-27 10:00 UTC), rolling 90일(2026-08-29 11:00–2026-11-27 10:00 UTC); export 최신행은 2026-11-27 06:00 UTC여서 종료부는 데이터 지연이 있다.
- Export dataset은 여러 프로젝트 비용을 포함하므로 `project.id`를 현재 GCP project로 제한했다. 다른 project rows와 project-null rows는 제외했다. 이로써 aggregate는 이 앱의 GCP 프로젝트 비용이며 billing account 전체 금액이 아니다.
- AWS: Cost Explorer `GetCostAndUsage`, UnblendedCost, USD. 30일은 2026-10-28 이상, 2026-11-27 미만(종료일 exclusive). 90일 월별은 2026-08-29 이상, 2026-11-27 미만; 8월/11월은 partial이며 11월은 estimated.
- Railway: Railway usage CLI project-level service/product 집계, USD. 비용은 usage 금액이며 workspace invoice와 동일하지 않다.
- 수치는 청구/usage 기록이며 실제 청구서 결제액과 적용 세금·환율·조정 시점은 다를 수 있다. 30일/90일 rolling window와 invoice month는 서로 다른 기간이다.

## GCP: rolling 30일 및 90일

| 서비스 | 30일 총액 KRW | 크레딧 KRW | 순비용 KRW |
|---|---:|---:|---:|
| Cloud SQL | 31,565.967 | 0 | 31,565.967 |
| Cloud Run | 24,508.966 | -7,011.791 | 17,497.175 |
| Artifact Registry | 2,594.259 | 0 | 2,594.259 |
| Cloud Storage | 0.006 | 0 | 0.006 |
| Secret Manager, Cloud Logging, BigQuery, Dataplex 등 | 0 | 0 | 0 |
| **합계** | **58,669.198** | **-7,011.791** | **51,657.407** |

rolling 90일 합계는 총액 **188,854.629 KRW**, 크레딧 **-21,325.188 KRW**, 순비용 **167,529.441 KRW**다. 이 기간에는 invoice tax 10,688.469 KRW가 포함되어 있어 단순 3개월 운영비 평균으로 사용하면 안 된다. 최근 rolling 30일에는 tax 행이 없었다.

| 서비스 | 90일 총액 KRW | 크레딧 KRW | 순비용 KRW |
|---|---:|---:|---:|
| Cloud SQL | 96,382.303 | 0 | 96,382.303 |
| Cloud Run | 74,671.841 | -21,325.188 | 53,346.654 |
| Invoice tax | 10,688.469 | 0 | 10,688.469 |
| Artifact Registry | 7,111.997 | 0 | 7,111.997 |
| Cloud Storage | 0.018 | 0 | 0.018 |
| **합계** | **188,854.629** | **-21,325.188** | **167,529.441** |

### 주요 SKU

| SKU | 30일 총액 KRW | 크레딧 KRW | 90일 참고 KRW | 해석 |
|---|---:|---:|---:|---|
| Cloud SQL zonal micro PostgreSQL | 13,177.596 | 0 | 40,292.994 | 데이터베이스 compute |
| Cloud SQL IP address reservation | 12,504.288 | 0 | 38,234.228 | Cloud SQL IP SKU; 인스턴스별 귀속은 export에서 미확인 |
| Cloud SQL standard storage | 5,872.665 | 0 | 17,828.200 | production/staging별 분리 불가 |
| Cloud SQL backups | 6.287 | 0 | 18.787 | production/staging별 분리 불가 |
| Cloud Run min-instance memory | 12,130.808 | -1,208.505 | gross 37,068.309 / net 33,392.816 | service-level min instance 사용과 정합 |
| Cloud Run min-instance CPU | 12,130.808 | -5,678.472 | gross 37,068.309 / net 19,700.210 | 30일 min-instance CPU+memory 순 17,374.639 KRW |
| Artifact Registry storage | 2,594.259 | 0 | 7,111.997 | 30일 전체 repository storage |
| Cloud Storage US multi-region | 0.006 | 0 | 0.018 | project filter 적용 |

Cloud Run request-based CPU는 총액 218.049, credit -124.390, 순액 93.659 KRW/30일; memory는 총액 13.196, credit -0.425, 순액 12.771 KRW/30일이다. 최소 인스턴스 SKU가 Cloud Run의 주 비용 요인이다. 할인/크레딧은 향후에도 같은 수준으로 적용된다고 보장하지 않는다.

### Invoice month 추이

| invoice month | 총액 KRW | 크레딧 KRW | 순비용 KRW | 기간 상태 |
|---|---:|---:|---:|---|
| 2026-08 | 71,362.018 | -7,578.083 | 63,783.935 | complete invoice month; usage date rows span month boundary |
| 2026-09 | 65,192.693 | -7,220.722 | 57,971.971 | 완료 월 |
| 2026-10 | 66,694.280 | -7,092.675 | 59,601.605 | 완료 월 |
| 2026-11 | 50,998.849 | -7,011.791 | 43,987.058 | month-to-date; export 시점 부분월 |

별도 [일별 CSV](./data/gcp-billing-daily-90d.csv)는 usage date 기준이며 부분 시작일·종료일 포함. 최초/최종 날짜를 완전한 calendar day로 비교하지 않는다.

### Staging 종료 전후 비용

Export의 `system_labels`/resource labels에 environment 구분이 없어 staging·production Cloud SQL 스토리지/IP 및 Cloud Run 비용을 정확히 분리할 수 없다. 비용별 staging 귀속과 staging 중단 전후 절감액은 **UNKNOWN**이다. Cloud SQL STOPPED라는 사실만으로 storage/IP 비용이 사라졌다고 볼 수 없다. staging 전후 청구 비교에 사용할 일관된 종료 날짜도 설정/기록에서 확보하지 못했다.

## AWS 및 Railway

### AWS Cost Explorer

| 범위 | 서비스별 비용 (USD) | 합계 |
|---|---|---:|
| 최근 30일 | Route 53 0.511312; Tax 0.050000; S3 0.013478; CloudFront 0.000205; KMS/CloudWatch/Glue 0 | **0.575 USD** |
| 2026-09 | 서비스 월합 | 0.584217 USD |
| 2026-10 | 서비스 월합 | 0.576928 USD |
| 2026-11 MTD | 서비스 월합 | 0.572591 USD (estimated) |
| 2026-08-29부터 partial | 서비스 월합 | 0.004938 USD |

일별 group-by-service 합계는 [AWS CSV](./data/aws-billing-daily-30d.csv)에 보존했다. 30일 합은 $0.574995 USD이며, 2026-11-01 이후 daily result에 `Estimated=true`가 표시됐다. 따라서 provider가 추후 조정할 수 있는 provisional daily split이다. Cost Explorer는 SKU Dimension을 제공하지 않아 AWS SKU별 상세 breakdown은 **UNKNOWN**이다. `USAGE_TYPE` 그룹 결과는 전체 비용과 reconcile되지 않아 SKU proxy로 쓰지 않았다. AWS 30일 서비스 집계에서 UnblendedCost와 NetUnblendedCost는 같았다.

### Railway usage

AI Portfolio 일치 project usage: 2026-09 **$0.2535**, 2026-10 **$0.2760**, 2026-11 MTD **$0.1843** (11월 월말 예상 **$0.4725**). 10월 PostgreSQL은 **$0.2425** (CPU $0.0012, memory $0.2075, volume $0.0338, egress 약 $0.0000); 별도 volume/other usage $0.0336. Workspace 전체 usage는 다른 프로젝트를 포함하며 이 프로젝트 비용으로 간주하지 않았다. 현재 이용 plan, 적용 credit, database 용량/HA/backup 적합성은 **UNKNOWN**.

공식 가격 문서에서 Railway는 CPU $20/vCPU-month, RAM $10/GB-month, volume $0.15/GB-month, egress $0.05/GB로 안내한다. Hobby $5 및 Pro $20은 포함 usage가 있는 최소 청구 계획이다. 따라서 24/7 1 vCPU + 1 GiB app은 **가정상 약 $30/month usage**이며 plan fee를 별도로 더하지 않는다. 실제 리소스 shape/요금은 배포 전 확인 필요.
