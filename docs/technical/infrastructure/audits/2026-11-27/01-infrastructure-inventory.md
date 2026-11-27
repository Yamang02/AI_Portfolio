# Infrastructure Inventory

**기준 시각:** 2026-11-27 (Asia/Seoul). 리소스 ID와 계정 식별자는 저장하지 않았다. 상태 값은 CLI/API의 읽기 전용 describe/list 응답이다.

## GCP

| 리소스 | 실측 상태/설정 | 리전·수량 | 출처 및 수집 방법 |
|---|---|---|---|
| Cloud Run production | Ready, 최신 revision에 트래픽 100%; 1 vCPU, 1 GiB, concurrency 80, max 20, service min instance 1, startup CPU boost 켜짐 | 서울 `asia-northeast3` | Cloud Run Services GET/describe, 2026-11-27. 리소스 한도/설정이며 사용량은 [Workload Report](./03-workload-report.md) 참조 |
| Cloud Run staging | Ready, 최신 revision에 트래픽 100%; 1 vCPU, 1 GiB, concurrency 80, max 20, min instance 미설정(기본 0) | 서울 `asia-northeast3` | 같은 방법/시각. 마지막 트래픽이 최신 revision 전체를 뜻하는 것은 아님 |
| Cloud SQL production | RUNNABLE, PostgreSQL 15, `db-f1-micro`, SSD 10 GB, zonal, backup 및 deletion protection 켜짐, public IPv4 켜짐 | 서울 `asia-northeast3` | Cloud SQL Admin API describe, 2026-11-27. DB logical size는 조사하지 않음 |
| Cloud SQL staging | STOPPED, PostgreSQL 15, `db-f1-micro`, SSD 10 GB, zonal, public IPv4 켜짐 | 서울 `asia-northeast3` | 같은 방법/시각. 중지 상태는 데이터·스토리지 제거를 뜻하지 않음 |
| Artifact Registry | production Terraform state에서 repository 1개 확인; 30일 storage SKU 과금 존재 | repository 리전은 서울 구성 | Terraform 원격 state 및 Billing Export. 실제 저장 이미지 수/보존 필요성은 UNKNOWN |
| BigQuery Billing Export | 표준 Billing Export 1개, dataset multi-region `US` | US multi-region | BigQuery dataset/table metadata 및 읽기 전용 쿼리 |
| Cloud Logging | `_Default` log bucket 30일, `_Required` 400일; 기본 sink 2개 | Global | Logging API bucket/sink list; 추가 sink 없음 |
| Enabled APIs | Run, SQL Admin, Monitoring, Logging, BigQuery 등 감사에 사용된 API enabled | 프로젝트 수준 | Service Usage API list |

### Staging 잔존 리소스

- Cloud Run staging은 Ready이고 30일 요청 지표 71건, 요청 로그 72건이 관측됐다. “staging 중단”은 완전 무트래픽 상태가 아니다.
- Cloud SQL staging은 STOPPED지만 SSD 10 GB와 public IPv4가 설정에 남아 있다. 청구 내보내기는 리소스별 label로 staging/production을 구분하지 않아 스토리지/IP의 staging 귀속 비용은 **UNKNOWN**이다.
- staging API 로그의 5xx 비율은 98.6% (71/72)다. 중지 DB가 원인이라는 가설은 가능하지만 로그/DB 연결 진단 없이 원인으로 확정하지 않는다.

## AWS

| 리소스 | 실측 수량/상태 | 위치·메모 | 출처 및 방법 |
|---|---:|---|---|
| CloudFront distributions | 4, 모두 `Deployed` | CloudFront global; production/staging의 main/profile 사이트 각각 존재 | CloudFront list, 2026-11-27 |
| S3 buckets | 5 | 사이트용 4개와 Terraform state용 1개로 역할 대조. bucket 이름은 비공개 처리 | S3 list 및 Terraform backend 설정 대조 |
| Route 53 hosted zone | 1 | global DNS | Route 53 list |
| ACM certificates | 3 | `us-east-1`에서 조회 | ACM list |
| IAM users | 6 | 사용자 이름/권한은 본 문서에 미기록 | IAM list |

CloudFront `Deployed`는 설정 배포 상태다. distribution의 Enabled 상태·트래픽, S3 bucket별 리전/크기/객체 수는 이 집계에서 확인하지 않았다. AWS CLI 기본 리전 설정은 서울(`ap-northeast-2`)이지만 이를 S3 각 bucket의 리전 실측값으로 간주하지 않는다.

## Railway 및 외부 서비스

- Railway 계정에서 프로젝트 3개가 보이며, AI Portfolio와 일치하는 프로젝트에는 PostgreSQL service가 있다. production deployment는 `SUCCESS`; 비-production 환경에는 deployment가 없었다. service region, CPU/RAM shape, plan tier는 **UNKNOWN**.
- 현재 앱의 production 설정은 Cloud SQL connection factory와 Cloud SQL 환경변수를 사용한다. Railway PostgreSQL이 production 앱의 dependency인지는 **확인되지 않음**.
- Redis Cloud는 사용자 제공 현황상 free plan이다. 앱 production/staging에서 Redis host 변수가 설정되어 있고 endpoint 문자열의 `asia-northeast1` 토큰으로 Tokyo 리전을 추정했으나, Redis console에서 vendor/region/plan/사용량을 검증하지 못했다. endpoint 값은 기록하지 않았다.
- Cloudinary 이미지 저장, Google Gemini API (`gemini-2.5-flash` 설정), AWS Cost Explorer, Google Cloud Billing/BigQuery, GitHub Actions가 코드/워크플로 의존성으로 확인됐다. Cloudinary 및 Gemini 처리 리전, Cloudinary 사용량/비용은 **UNKNOWN**.
- Billing Export의 US multi-region은 보고서/비용 데이터 위치이며, application DB 리전으로 보지 않는다.

## Terraform 및 배포 Drift

| 비교 | 실물과 정의된 state의 차이 | 영향 |
|---|---|---|
| Production Cloud SQL | 실물에 RUNNABLE DB가 있지만 production 원격 Terraform state에 `google_sql_database_instance`가 없음. production 코드에는 DB 정의가 있음 | 수동 생성/import 여부를 확정하고 state ownership을 복구하기 전 `apply`/삭제 금지 |
| Staging Cloud SQL | staging 코드·원격 state·실물 DB 존재가 일치; 실물은 STOPPED | 상태 drift라기보다 실행 상태/비용 귀속 문제 |
| Production AWS site | 코드상 main/profile 두 distribution·bucket이 있으나 state에는 CloudFront/S3 각각 1개; 실물에는 사이트용 각 2개 | profile hosting 리소스가 state 밖일 가능성 |
| Staging AWS profile | staging 코드/state에는 main site만 있으나 실제 profile staging distribution/bucket이 추가 존재하고 별도 workflow가 배포 | profile staging 리소스가 Terraform state 밖일 가능성 |
| Cloud Run runtime fields | Terraform module이 annotation/template/traffic 일부를 ignore_changes 처리; 실물 min instance 1은 서비스 설정에서 관측 | 의도된 console/CI runtime 설정일 수 있어 단순 drift로 변경하지 않음 |

원격 Terraform state는 S3에서 메모리 스트림으로 읽고 resource type/count만 산출했으며 state 본문을 출력하거나 저장하지 않았다. `terraform plan`/`apply`는 실행하지 않았다. 로컬 staging errored state는 canonical 원격 state로 취급하지 않았다.

## 제거 후보에 대한 안전 경계

- 멈춘 staging Cloud SQL: 스토리지/IP 비용의 staging 분리값이 없어 절감액은 UNKNOWN. 데이터 보존과 재가동 필요성을 확인하기 전 제거 후보로 확정하지 않는다.
- Terraform state bucket: backend가 참조하며 삭제 대상이 아니다.
- Redis: Spring Session, cache, rate-limiting 경로가 의존하므로 현재 교체 계획 없이 제거 불가.
- Cloud Run production min instance: 청구 절감 잠재력이 있으나 startup latency 표본 최고값이 약 64초다. 서비스 품질 기준/부하 검증 전 변경하지 않는다.
- Artifact Registry: 30일 storage 과금 2,591 KRW. 이미지 rollback/배포 참조를 확인하지 않은 이미지 삭제는 권고하지 않는다.
