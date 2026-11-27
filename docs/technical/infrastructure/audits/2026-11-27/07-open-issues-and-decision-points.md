# Open Issues & Decision Points

이 감사에서는 다음 항목을 `UNKNOWN`으로 남긴다. 근거 확인과 승인이 끝나기 전 비용 절감/리소스 제거/목표 아키텍처 결정의 전제로 삼지 않는다.

## 우선순위가 높은 미확인 사항

| 항목 | 현재 미확인 값/근거 | 다음 읽기 전용 확인 또는 별도 승인 질문 |
|---|---|---|
| Railway DB readiness | service region, plan, vCPU/RAM/volume, HA/backups, production data presence, app connectivity 모두 UNKNOWN | 현재 DB가 production data를 보유하는지, migration target/region/SLO가 무엇인지 확인 |
| Redis Cloud | console access/plan/usage/memory/connection/eviction/cost unavailable; Tokyo는 endpoint hostname token에서만 추론 | Redis Cloud dashboard/API에서 metadata/usage를 안전하게 집계; vendor, Tokyo region, free tier를 검증 |
| staging 종료 영향 | Cloud SQL staging STOPPED, Run traffic requests 71/72 logs, 5xx 71; per-resource staging cost 분리 안 됨 | staging을 언제 어떤 상태로 중단했는지 변경이력·청구일 확인; 5xx 원인과 CI/source를 확인 |
| Cloud SQL 실제 데이터 | logical DB/table 크기, row counts, extension, migration history, backup/PITR restore time UNKNOWN | 읽기 전용 catalog/backup metadata 점검 및 staging 복원 rehearsal 승인 |
| Production SQL memory | 720 hourly metrics에서 memory utilization 100%, DB CPU 낮음 | Cloud SQL query insights/metrics로 memory pressure의 원인·영향을 판단; 인스턴스 축소 금지 |
| Request log coverage | 30일 요청 로그 보존 bucket이 30일이라 earliest coverage가 2026-10-29 02:13 UTC; 최초 16h/종료부 일부가 잘릴 수 있음 | 장기 원시 로그가 아니라 필요한 privacy-safe aggregate 보존기간을 정함 |
| Endpoint mapping | 392 non-OPTIONS log requests route template 미매핑; raw URL은 문서 보존 금지 | 쿼리값 제거 parser 개선 또는 앱에서 route template telemetry 제공 여부 검토 |
| CPU/memory granularity | Monitoring distribution hourly P95; startup production 17 hourly percentile sample, staging metric coverage 짧음 | percentile sample count와 cold-start event별 표본을 별도 안전 집계 |
| DB/network cost labels | billing labels로 SQL storage/IP/Cloud Run 환경 분리 불가 | user-controlled labels/cost allocation을 향후 적용할지 정책 결정; 본 감사에서 label 변경 안 함 |
| Billing account export completeness | 최근 30일 GCP export는 usage charges, invoice-month와 tax/credit timing 차이 존재 | 최종 invoice와 billing export snapshot cut-off를 맞춘 비용 reconciliation 필요 |
| AWS SKU level | Cost Explorer의 SKU dimension 미지원/USAGE_TYPE grouping 미reconcile | Cost and Usage Report 사용 여부/보존정책 결정; 새 export 생성은 승인 없이는 하지 않음 |
| AWS object/infrastructure use | CloudFront 4개 모두 Deployed, Enabled/traffic/storage size unknown; S3 regions/objects unknown | distribution별 origin/canonical workflow/최근 traffic, 객체 보존/복구 dependency 확인 |
| Terraform ownership | Cloud SQL prod 및 AWS profile/site 리소스의 state 누락; exact drift/import history unknown | read-only state/ref inventory 후 owner와 import plan 승인. `apply` 또는 state surgery 금지 |
| Admin security boundary | Custom HttpSession + Redis; full endpoint auth/role matrix dynamic test 안 함 | Admin frontend/API origin, cookie/CORS/CSRF, roles, service account 범위를 확인 |
| Background jobs | 코드 내 `@Scheduled`/Spring Batch 미검출; 외부 scheduler/수동 cron UNKNOWN | GitHub schedule/Cloud Scheduler/외부 API callers를 운영 담당자와 확인 |
| GCP external service region | Cloudinary, Gemini API processing location/retention UNKNOWN | vendor console/API contractual region/data policy 확인 |

## 결정 포인트

1. **비용 목표:** 총 청구 절감, predictable spend, 최소 운영 부담 중 우선순위와 비교기간을 정한다. AWS USD와 GCP KRW 비교환율/부가세 기준도 합의한다.
2. **서비스 목표:** Seoul 사용자 기준 endpoint P95/P99, cold start 허용치, availability, RPO/RTO, backup retention을 프레임워크/host 선택보다 먼저 정한다.
3. **데이터 및 리전:** app, PostgreSQL, Redis를 어떤 리전에 두며 Cross-region call을 허용할지 결정한다. Railway Singapore가 후보이면 Seoul→Singapore probe와 복구/egress 비용을 측정한다.
4. **Admin 분리 수준:** 현재처럼 Admin UI host만 분리, Admin MPA를 독립 frontend package/pipeline로 분리, API/process와 DB ownership까지 분리하는 세 수준의 요구를 구분한다.
5. **Staging 정책:** staging 유지 여부와 cold-start test/DB restore 필요성을 결정하고, shutdown 이후 실제 청구액을 environment별로 측정할 tagging 방식을 정한다.
6. **Terraform drift:** 코드를 현물에 맞추거나 현물을 승인된 Terraform state로 import하는 소유권 복구 방식과 시점을 정한다.
7. **Framework:** 낮은 CPU 관측만으로 framework migration을 선택하지 말고 memory/startup/operational tooling 측정, 기능 패리티, 팀 역량을 비교한다.

## 권고하지 않는 즉시 조치

- staging SQL, Cloud Run service, CloudFront/S3, Terraform state, Artifact Registry 이미지, Redis를 비용 절감 이유만으로 제거하지 않는다.
- Cloud Run min instance를 0으로, Cloud SQL 크기를 더 작게, public IP를 비활성화하는 변경을 부하/네트워크/복구검증 없이 적용하지 않는다.
- Railway의 현재 낮은 project usage를 production DB의 예상 청구액 또는 capacity로 간주하지 않는다.
- Framework, Railway region, Admin target architecture 중 하나를 본 감사에서 확정하지 않는다.
