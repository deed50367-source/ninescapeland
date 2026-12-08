export const releaseRepository = 'deed50367-source/ninescapeland';
export const releaseAudience = 'ninescape-cms-release';
export function trustedReleaseClaims(claims: Record<string, unknown>) {
  const deploy = claims.workflow_ref === `${releaseRepository}/.github/workflows/deploy.yml@refs/heads/main`
    && ['push', 'workflow_dispatch'].includes(String(claims.event_name));
  const recovery = claims.workflow_ref === `${releaseRepository}/.github/workflows/cms-release-recovery.yml@refs/heads/main`
    && ['schedule', 'workflow_dispatch'].includes(String(claims.event_name));
  return claims.repository === releaseRepository && claims.ref === 'refs/heads/main'
    && (deploy || recovery)
    && /^\d+$/.test(String(claims.run_id)) && /^[a-f0-9]{40}$/.test(String(claims.sha));
}
