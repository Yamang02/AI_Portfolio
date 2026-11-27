# Workload Report

## 측정 조건

- Monitoring: 2026-10-28 10:00–2026-11-27 10:00 UTC, 30일. Cloud Run Cloud Monitoring API, 1시간 aligner. Cloud SQL 지표도 같은 기간의 720 hourly points(30일)에서 집계했다.
- Request logs: 같은 query window 요청. `_Default` bucket retention이 30일이라 실제 가장 이른 요청 로그는 2026-10-29 02:13:25 UTC, 가장 최근은 2026-11-27 04:34:07 UTC; window 가장자리 일부 누락 가능. 2,392 entries를 pagination으로 수집해 service/status/latency/허용된 route template만 집계했다. URL/query/body는 보존하지 않았다.
- Cloud Run request metric의 `route` label은 항상 비어 있는 공식 metric 특성 때문에 endpoint 빈도는 Logging의 request URL 경로를 template로 매핑했다. 872건은 OPTIONS 480건 및 매핑되지 않은 경로 392건을 포함한다.
- 요청 latency는 `httpRequest.latency`(ms) 실측 로그 분포, 컨테이너 내 요청시간 포함. cold startup latency와 네트워크/클라이언트 전체 RTT는 별도다.

## 요청·상태·latency

| 서비스 | Cloud Monitoring requests | Logging entries | HTTP status counts | 전체 상태 P50/P95/P99 (ms) | 2xx P50/P95/P99 (ms) |
|---|---:|---:|---|---|---|
| Production | 2,320 | 2,320 | 200: 2,192; 401: 83; 500: 45 | 201.78 / 1,852.83 / 6,498.08 | 203.25 / 1,989.22 / 6,520.52 |
| Staging | 71 | 72 | 302: 1; 500: 10; 503: 61 | 14,106.75 / 17,406.49 / 20,318.21 | 표본 없음 |

서비스별 log count 차이는 1건이며 source/boundary 수집 시점 차이로 보인다. Production 5xx는 45/2,320=1.94%; 401은 83/2,320=3.58%. Staging 5xx는 71/72=98.61%. 원인을 인프라/애플리케이션 중 하나로 단정할 수 없다.

## Endpoint 요청 빈도

아래는 production과 staging을 합친 로그의 method + route template별 요청 수다. 측정기간/원천은 위 30일 request log와 동일하며 query string, 사용자 값, raw URL은 제외했다. 전체 요청 로그 커버리지와 mapping 누락 때문에 route별 합이 전체 request count와 같지 않다.

| Method + route template | Requests |
|---|---:|
| OPTIONS (preflight) | 480 |
| GET `/api/admin/auth/session` | 390 |
| GET `/api/tech-stack` | 279 |
| GET `/api/admin/articles` | 75 |
| POST `/api/admin/upload/image` | 67 |
| GET `/api/admin/projects` | 65 |
| GET `/api/data/certifications` | 59 |
| GET `/api/profile-introduction` | 59 |
| GET `/api/data/education` | 58 |
| GET `/api/data/experiences` | 58 |
| GET `/api/articles` | 54 |
| GET `/api/admin/cloud-usage/aws/trend/30days` | 44 |
| GET `/api/admin/cloud-usage/gcp/trend/30days` | 44 |
| GET `/api/data/projects` | 32 |
| GET `/api/admin/articles/series/search` | 30 |

이 top list는 route mapping에 성공한 예시이며 합계가 전체 로그와 같지 않다. 구체 route가 매칭되지 않은 392건을 포함한 mapping coverage 경계는 JSON/CSV 집계에 기록했다.

## Cloud Run capacity vs 관측 사용량

| 지표 | Production | Staging | 단위와 산출 |
|---|---:|---:|---|
| configured CPU / memory | 1 / 1 | 1 / 1 | vCPU / GiB, service 설정 한도 |
| configured concurrency / max instances | 80 / 20 | 80 / 20 | per instance / count, service 설정 한도 |
| billable instance time | 2,592,892.9 | 692.2 | 초/30일, Monitoring `container/billable_instance_time` 합 |
| hourly P95 CPU utilization 평균 / 최고 | 0.010 / 0.0685 | 0.5015 / 0.7895 | 비율(100% 기준), hourly distribution P95 값의 평균/최고; stage는 15개 시간 표본 |
| hourly P95 memory utilization 평균 / 최고 | 0.4566 / 0.5098 | 0.1601 / 0.2495 | 비율; stage는 15개 시간 표본 |
| hourly P95 max request concurrency 최고 | 11.8 | 1.95 | concurrent requests; 정수 instance-level exact max가 아닌 hourly distribution percentile |
| hourly startup latency P95 평균 / 최고 | 63,995 / 약 63,995 | 15,689 / 19,925 | ms; production 17개 hourly percentile, staging 38개 |
| observed instance count 최고 | 2 | 2 | instance 수, metric 관측 최고; config max는 20 |
| received / sent bytes | 77,290,058 / 152,438,800 | 14,886 / 13,421 | byte/30일, Cloud Run container network metrics; 청구상 public egress와 동일하다고 보지 않음 |

CPU/memory utilization은 `run.googleapis.com/container/{cpu,memory}/utilizations`의 DELTA distribution hourly P95 align 결과다. `MeanOfHourlyP95`로 의미를 한정한다. billable time이 production에서 30일 × 1 instance에 가까워 min instance=1의 실제 비용 효과를 보여준다. Startup latency는 지연의 표본 수가 적고 시간 bucket이 성기며, HTTP request P95와 혼동하면 안 된다.

## Cloud SQL / PostgreSQL

| 지표 | Production | 단위·해석 |
|---|---:|---|
| CPU utilization | 평균 0.0789, 최고 시간별 평균 0.1085 | quota 대비 비율, 720 hourly points |
| memory utilization | 1.000 (모든 720 points) | quota 대비 비율. 100% 메모리 점유 신호; shared-core metric 의미/실제 장애 영향은 DB 진단 필요 |
| `disk/bytes_used` | 평균 77,947,273; 최고 78,401,536 | byte, instance disk metric; 논리 DB/table 크기와 같지 않음 |
| `num_backends` | 평균 3.13; 최고 20 | PostgreSQL backend connection 수, 720 hourly points |
| network received / sent | 41,029,028,806 / 100,484,916,697 | byte/30일, Cloud SQL network metric. public Internet egress와 동일하다고 해석할 수 없음 |

staging Cloud SQL은 STOPPED여서 동일한 사용량 지표가 없다. 실제 database별 logical size/table row count, WAL, query performance, backup 크기 및 IOPS는 미수집이므로 **UNKNOWN**.

## Redis

Production과 staging은 각기 다른 Redis endpoint 값을 설정한 것으로 확인됐으나, host/데이터/명령/메모리/connection/eviction/latency 사용량 지표는 Redis Cloud console에서 접근하지 못했다. plan은 사용자 제공 배경상 free이며 독립 검증되지 않았다. endpoint host string의 Tokyo region token은 추론이지 별도 console 측정이 아니다.
