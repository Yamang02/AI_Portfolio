export const READINESS_CHECK = Symbol('PUBLIC_API_READINESS_CHECK');

export type ReadinessCheck = () => boolean | Promise<boolean>;
