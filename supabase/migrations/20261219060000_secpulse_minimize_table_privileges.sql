-- SecPulse least-privilege grants.
-- RLS policies continue to enforce auth.uid() = user_id.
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
