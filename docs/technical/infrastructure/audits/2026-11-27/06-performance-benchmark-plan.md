# Performance Benchmark Plan

이 문서는 계획이며 실행 기록이 아니다. 본 감사에서는 production 부하 테스트, synthetic traffic, DB query, 배포, staging 변경을 수행하지 않았다.

## 목적

- 현재 Seoul Cloud Run + Cloud SQL 기준과 승인된 후보 환경의 backend response, DB round-trip, cold-start, session, external integration latency를 같은 절차로 비교한다.
- Korea-to-region client latency와 backend-to-database/Redis latency를 분리해 region move의 효과를 구분한다.
- framework 변경은 전체 API parity와 동일 resource budget 비교로 검증하고, framework 자체의 standalone hello-world 수치로 결론 내리지 않는다.

## 사전 조건 및 안전 통제

1. 사용자 승인을 별도 확보하고 테스트 환경을 명시한다. 현재 staging API는 30일 로그 72건 중 71건이 5xx이며 SQL은 STOPPED라, 먼저 오류 원인과 staging 복구 승인·작업이 필요하다. 이 audit은 복구하지 않았다.
2. Production 부하 테스트 금지. Production에는 기존 passive telemetry만 baseline으로 사용한다. 후보 workload는 staging 또는 별도 승인된 non-production 환경에서만 수행한다.
3. 개인정보/실제 admin 계정/실제 이미지 삭제를 쓰지 않는다. 테스트 데이터와 계정은 synthetic, 이미지 업로드는 격리 storage, DB write는 disposable dataset으로 제한한다.
4. 비교 서비스 생성/배포는 본 계획 외의 별도 승인 및 실행 계획 대상이다. 현 audit에서 신규 cloud resource는 만들지 않았다.
5. 최대 동시성·요청률·테스트 시간·중단 기준·비용 상한을 테스트 전에 승인한다. 특정 임계값은 현재 정의되어 있지 않다.

## 실험 설계

| 단계 | 절차 | 수집 지표 |
|---|---|---|
| 0. Baseline 고정 | 동일 API payload/schema, JDK, build flags, DB dataset/indices, Redis behavior, TLS 및 client region 기록. 현재 30일 passive baseline을 기준 자료로 저장 | response P50/P95/P99, status, request/hour, CPU/memory percentile, instance/startup, DB connections, bytes |
| 1. Endpoint matrix | Public read endpoints, Admin auth/session (격리 test account), DB-heavy read, image metadata/write (격리), AWS/GCP cost dashboard를 대표 경로로 구분 | endpoint별 성공률, server response latency, client end-to-end latency, DB span, dependency timeout/error |
| 2. Warm steady test | 일정 concurrency에서 단계적으로 요청량을 올려 service가 안정된 구간 확보. production traffic과 구분하고 approved cost/stop ceiling 준수 | P50/P95/P99, throughput, error, throttling, CPU/memory, concurrency, DB pool wait/connection count |
| 3. Cold start test | instance가 0인 test service에서 idle 이후 첫 요청 수집; non-prod에서만 반복. Production min instance 설정을 바꾸지 않음 | startup latency, first-request latency, readiness, first DB/Redis connection |
| 4. Region/DB split test | 가능하면 동일 build를 서울과 후보 region에 두고 client probe를 Seoul에서 수행. Backend↔DB/Redis는 tracing/tcp timing을 분리 수집 | Korea client RTT, backend↔DB RTT, query latency, Redis RTT, egress volume |
| 5. Endurance/restore | 정책·backup 요구에 맞춰 짧은 soak와 restore rehearsal를 non-prod에서 수행 | memory growth, pool saturation, errors, backup/restore duration, RPO evidence |

## 데이터/분석 규칙

- 결과에 environment, region, build digest, resource shape, database/version, cache tier, dataset size, test window, concurrency, units, sample count를 기록한다.
- 각 latency는 최소 1,000 measured requests 또는 충분히 지속된 interval을 확보하기 전 tail percentile을 의사결정에 쓰지 않는다. 샘플링 제한으로 미달하면 P95/P99는 **UNKNOWN** 처리한다.
- 표본 간에 status code, endpoint mix, cold/warm 비율, request body가 다르면 직접 비교하지 않는다. 성공과 전체 요청 Pxx를 별도 보고한다.
- 결과는 raw endpoint/개인 값이 없는 aggregate CSV/JSON으로 보존한다. Error logs에는 secret, cookie/session ID, payload를 기록하지 않는다.
- acceptance SLO, 허용 비용, rollback threshold는 제품/운영 담당자가 실험 전에 합의한다. 본 문서가 목표 수치를 정하지 않는다.

## 현재 audit baseline (비교 참조)

30일 production log sample 2,320건; 전체 P50/P95/P99 202/1,853/6,498 ms, successful 2xx 203/1,989/6,521 ms. Cloud Run hourly P95 CPU utilization 평균 1.0%, memory 45.7%; startup latency hourly P95 최고 약 64 s(17 hourly percentile samples). DB CPU 평균 7.9%, memory utilization 100%. 측정 기간/표본 caveat는 [Workload Report](./03-workload-report.md)에 있다. 이 값들은 클라이언트-리전 RTT나 benchmark SLO로 쓰지 않는다.
