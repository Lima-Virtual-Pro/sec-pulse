-- Migration 20261219055405: least-privilege grants for SecPulse.
-- Row ownership remains enforced by the existing RLS policies.
REVOKE ALL PRIVILEGES ON TABLE
  public.secpulse_scans,
  public.secpulse_findings,
  public.secpulse_reports,
  public.secpulse_audit_logs
FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.secpulse_scans TO authenticated;
GRANT SELECT, INSERT ON TABLE public.secpulse_findings TO authenticated;
GRANT SELECT, INSERT ON TABLE public.secpulse_reports TO authenticated;
GRANT SELECT, INSERT ON TABLE public.secpulse_audit_logs TO authenticated;
