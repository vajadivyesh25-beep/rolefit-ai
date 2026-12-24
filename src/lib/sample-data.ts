import type { PublicAnalysisRecord } from './types';

export const SAMPLE_INPUT = {
  jobTitle: 'Staff Platform Engineer — Stripe',
  jobDescription:
    'Design and scale multi-region Go services handling 200k+ RPS. Own PostgreSQL sharding, OpenTelemetry distributed tracing, and strict 99.99% SLO reliability across core ledger pipelines. Partner with product engineering to prevent cascading retries across gRPC service meshes and lead chaos failover drills.',
  resumeText: `## Experience
- Staff Software Engineer, Northstar Cloud (2022–Present)
  - Worked on backend APIs and improved database speed.
  - Built gRPC microservices in Go with PostgreSQL read replicas handling 18M daily requests.
  - Added logging and monitoring to microservices.
  - Mentored 6 backend engineers on distributed systems design reviews and incident response.
- Senior Backend Engineer, LedgerFlow (2019–2022)
  - Helped migrate legacy REST endpoints to typed APIs and reduced deployment friction.
  - Maintained Docker and Kubernetes clusters across AWS regions.`,
};

export const SAMPLE_PUBLIC_REPORT: PublicAnalysisRecord = {
  id: 'sample-staff-platform-stripe',
  job_title: 'Staff Platform Engineer — Stripe',
  match_score: 84,
  is_public: true,
  created_at: '2026-12-24T06:00:00.000Z',
  summary_json: {
    fitLabel: 'Strong Architecture Fit',
    fitSummary: '6 matched competencies · 3 missing signals',
    matchedSkills: [
      'Go & gRPC',
      'PostgreSQL',
      'Distributed Systems',
      'Kubernetes & Docker',
      'AWS Infrastructure',
      'Incident Response',
    ],
    missingSkills: [
      'OpenTelemetry',
      '99.99% SLO Ownership',
      'Multi-Region Failover',
    ],
    bulletRewrites: [
      {
        category: 'LATENCY & SCALE',
        before: 'Worked on backend APIs and improved database speed.',
        after:
          'Re-architected high-throughput Go microservices and PostgreSQL read replicas, cutting p99 API latency by 42% across 18M daily requests.',
      },
      {
        category: 'OBSERVABILITY',
        before: 'Added logging and monitoring to microservices.',
        after:
          'Instrumented distributed tracing with OpenTelemetry across 14 gRPC services, reducing mean time to resolution (MTTR) from 48m to 9m.',
      },
      {
        category: 'RELIABILITY & MIGRATION',
        before: 'Helped migrate legacy REST endpoints to typed APIs and reduced deployment friction.',
        after:
          'Led phased migration of core REST services to typed gRPC contracts with automated CI canary gates, eliminating schema-drift rollbacks across 4 teams.',
      },
    ],
    interviewQuestions: [
      {
        question: 'How would you partition a hot PostgreSQL ledger table without downtime?',
        focus:
          'Focus on dual-write backfill, logical replication cutover, and idempotent shard-key routing.',
      },
      {
        question: 'Where does tail-based OpenTelemetry sampling break down at 200k RPS?',
        focus:
          'Discuss collector memory pressure, trace-ID consistent hashing, and error-priority head sampling.',
      },
      {
        question: 'Walk through a 99.99% SLO burn-rate alert you designed and defended.',
        focus:
          'Highlight multi-window error budget burn thresholds and automated rollback triggers.',
      },
      {
        question: 'How do you prevent cascading retries across gRPC service meshes?',
        focus:
          'Cover adaptive concurrency limits, jittered backoff, and retry-budget enforcement at the client.',
      },
      {
        question: 'Tell me about a multi-region failover drill that exposed a hidden bottleneck.',
        focus:
          'Structure with context, DNS/connection-pool drain behavior, and the permanent runbook fix.',
      },
    ],
    engine: 'local-heuristic',
  },
};
