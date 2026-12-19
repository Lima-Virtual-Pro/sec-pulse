(function () {
  "use strict";
  const CONFIG_KEY = "secpulse.supabase.config.v2";
  const DEFAULT_URL = "https://xacuawtdrdqjoyxmkykg.supabase.co";
  const DEFAULT_PUBLIC_KEY = "sb_publishable_G_jbQLjCpqVYxSGT4LC7bw_9YBmjZWI";
  const SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2";
  let client = null;
  let clientConfig = "";
  let authSubscription = null;
  let sdkPromise = null;

  const $sb = (id) => document.getElementById(id);
  const statusEl = $sb("sb-status");
  const setStatus = (message, kind) => {
    statusEl.className = "notice " + (kind || "info");
    statusEl.textContent = message;
  };
  const readConfig = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}");
      const savedUrl = String(saved.url || DEFAULT_URL).trim().replace(/\/+$/, "");
      const migrated = savedUrl === "https://xinhgatxufnrxdtpeziy.supabase.co";
      return {
        url: migrated ? DEFAULT_URL : savedUrl,
        key: migrated ? DEFAULT_PUBLIC_KEY : String(saved.key || DEFAULT_PUBLIC_KEY).trim()
      };
    } catch (_) {
      return { url: DEFAULT_URL, key: "" };
    }
  };
  const getInputConfig = () => ({
    url: String($sb("sb-url").value || "").trim().replace(/\/+$/, ""),
    key: String($sb("sb-key").value || DEFAULT_PUBLIC_KEY).trim()
  });
  const configFingerprint = (cfg) => cfg.url + "|" + cfg.key;
  function validConfig(cfg) {
    try {
      const u = new URL(cfg.url);
      return (u.protocol === "https:" || u.hostname === "localhost") && !!cfg.key && cfg.key.length > 20;
    } catch (_) {
      return false;
    }
  }
  function fillConfig() {
    const cfg = readConfig();
    $sb("sb-url").value = cfg.url;
    $sb("sb-key").value = cfg.key;
  }
  async function loadSDK() {
    if (window.supabase && typeof window.supabase.createClient === "function") return;
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SDK_URL;
      script.async = true;
      script.onload = () => {
        if (window.supabase && typeof window.supabase.createClient === "function") resolve();
        else reject(new Error("Biblioteca Supabase carregada, mas createClient não foi encontrada."));
      };
      script.onerror = () => reject(new Error("Não foi possível carregar o SDK Supabase. Verifique a conexão com a internet."));
      document.head.appendChild(script);
    });
    return sdkPromise;
  }
  async function getClient(cfg) {
    cfg = cfg || readConfig();
    if (!validConfig(cfg)) throw new Error("Informe uma URL válida e a chave pública do projeto.");
    await loadSDK();
    const fingerprint = configFingerprint(cfg);
    if (!client || clientConfig !== fingerprint) {
      if (authSubscription) {
        try { authSubscription.unsubscribe(); } catch (_) {}
        authSubscription = null;
      }
      client = window.supabase.createClient(cfg.url, cfg.key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce", storageKey: "sb-xacuawtdrdqjoyxmkykg-auth-token" }
      });
      clientConfig = fingerprint;
      const authState = client.auth.onAuthStateChange((_event, session) => {
        renderSession(session);
      });
      authSubscription = authState.data.subscription;
    }
    return client;
  }
  function renderSession(session) {
    const signedIn = !!(session && session.user);
    window.dispatchEvent(new CustomEvent("secpulse:auth-user-change", {
      detail: { userId: signedIn ? session.user.id : null }
    }));
    $sb("sb-signout").disabled = !signedIn;
    $sb("sb-sync-current").disabled = !signedIn || !$sb("sb-confirm-sync").checked;
    const authBadge = document.getElementById("auth-status");
    const loginLink = document.getElementById("google-entry");
    if (authBadge) {
      authBadge.textContent = signedIn ? "● conectado: " + (session.user.email || "Google") : "○ não conectado";
      authBadge.className = signedIn ? "pill green" : "pill";
      authBadge.title = signedIn ? "Sessão Supabase/Google ativa neste navegador" : "Nenhuma sessão autenticada detectada";
    }
    if (loginLink) loginLink.textContent = signedIn ? "Conta Google" : "Entrar com Google";
    const headerLogout = document.getElementById("auth-signout-header");
    if (headerLogout) headerLogout.hidden = !signedIn;
    if (signedIn) {
      setStatus("Autenticado como " + (session.user.email || session.user.id) + ". A sincronização é manual.", "ok");
    } else {
      setStatus("Sem sessão autenticada. Entre com Google para conectar sua conta.", "info");
    }
  }
  async function testConnection() {
    const cfg = getInputConfig();
    if (!validConfig(cfg)) {
      setStatus("Informe a URL HTTPS e a chave pública (publishable ou anon).", "danger");
      return;
    }
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    $sb("sb-save-config").disabled = true;
    setStatus("Carregando SDK e testando a API…", "info");
    try {
      const sb = await getClient(cfg);
      const result = await sb.from("secpulse_scans").select("id").limit(1);
      if (result.error) throw result.error;
      const sessionResult = await sb.auth.getSession();
      if (sessionResult.error) throw sessionResult.error;
      renderSession(sessionResult.data.session);
      if (sessionResult.data.session) {
        setStatus("Conexão REST validada; sessão autenticada como " + (sessionResult.data.session.user.email || "usuário") + ".", "ok");
      } else {
        setStatus("Conexão REST validada. Tabela secpulse_scans acessível; faça login por e-mail para consultar e gravar seus registros.", "ok");
      }
    } catch (err) {
      setStatus("Falha na conexão: " + (err.message || String(err)), "danger");
    } finally {
      $sb("sb-save-config").disabled = false;
    }
  }
  async function sendLoginLink() {
    const cfg = readConfig();
    const email = String($sb("sb-email").value || "").trim();
    if (!email) {
      setStatus("Informe o e-mail para receber o link de acesso.", "danger");
      return;
    }
    try {
      const sb = await getClient(cfg);
      setStatus("Enviando link de acesso…", "info");
      const redirectTo = window.location.origin + window.location.pathname;
      const result = await sb.auth.signInWithOtp({
        email: email,
        options: { emailRedirectTo: redirectTo, shouldCreateUser: true }
      });
      if (result.error) throw result.error;
      setStatus("Link enviado para " + email + ". Abra o e-mail neste navegador para concluir o login.", "ok");
    } catch (err) {
      setStatus("Não foi possível enviar o link: " + (err.message || String(err)) + ". Confira se o provedor Email está habilitado e a URL de redirecionamento permitida.", "danger");
    }
  }
  async function signOut() {
    try {
      if (!client) client = await getClient();
      const result = await client.auth.signOut();
      if (result.error) throw result.error;
      renderSession(null);
      setStatus("Sessão encerrada neste navegador.", "info");
    } catch (err) {
      setStatus("Erro ao sair: " + (err.message || String(err)), "danger");
    }
  }
  function severity(priority) {
    return ({ "Crítica": "critical", "Alta": "high", "Média": "medium", "Baixa": "low" })[priority] || "info";
  }
  let syncInProgress = false;
  async function workspaceFingerprint(workspace) {
    const snapshot = {
      id: workspace.id,
      name: workspace.name || "",
      role: workspace.role || "",
      tasks: workspace.tasks || [],
      evidence: workspace.evidence || [],
      snapshots: workspace.snaps || [],
      acceptances: workspace.acceptances || []
    };
    const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function syncWorkspaces() {
    if (syncInProgress) return;
    if (!$sb("sb-confirm-sync").checked) {
      setStatus("Marque a confirmação de envio dos dados antes de sincronizar.", "danger");
      return;
    }
    syncInProgress = true;
    const button = $sb("sb-sync-current");
    button.disabled = true;
    const confirmed = window.confirm("Enviar uma cópia dos dados locais dos workspaces ainda não sincronizados para a conta Supabase autenticada? O sistema ignorará automaticamente conteúdos idênticos já concluídos. O envio inclui possíveis nomes, e-mails e registros de aceite.");
    if (!confirmed) {
      syncInProgress = false;
      button.disabled = false;
      return;
    }
    button.textContent = "Sincronizando…";
    try {
      const sb = await getClient(readConfig());
      const userResult = await sb.auth.getUser();
      if (userResult.error) throw userResult.error;
      const user = userResult.data.user;
      if (!user) throw new Error("Sessão não autenticada. Entre com Google antes de sincronizar.");
      let completed = 0;
      let skipped = 0;
      for (const workspace of state.workspaces) {
        const fingerprint = await workspaceFingerprint(workspace);
        const existingResult = await sb.from("secpulse_scans")
          .select("id")
          .eq("user_id", user.id)
          .eq("scan_type", "workspace_sync")
          .eq("status", "completed")
          .contains("metadata", { workspace_id: workspace.id, sync_fingerprint: fingerprint })
          .limit(1);
        if (existingResult.error) throw existingResult.error;
        if (existingResult.data && existingResult.data.length) {
          skipped++;
          continue;
        }
        const startedAt = new Date().toISOString();
        const scanResult = await sb.from("secpulse_scans").insert({
          user_id: user.id,
          name: "SecPulse Studio · " + (workspace.name || "Workspace"),
          target: workspace.name || null,
          scan_type: "workspace_sync",
          status: "created",
          started_at: startedAt,
          metadata: {
            app: "SecPulse Studio",
            app_version: APP.version,
            workspace_id: workspace.id,
            sync_fingerprint: fingerprint,
            task_count: (workspace.tasks || []).length,
            evidence_count: (workspace.evidence || []).length,
            snapshot_count: (workspace.snaps || []).length,
            acceptance_count: (workspace.acceptances || []).length
          }
        }).select("id").single();
        if (scanResult.error) throw scanResult.error;
        const scanId = scanResult.data.id;
        try {
          const tasks = (workspace.tasks || []).map((task) => ({
            scan_id: scanId,
            user_id: user.id,
            title: task.title || "Tarefa SecPulse",
            description: task.notes || null,
            severity: severity(task.priority),
            category: task.asset || "task",
            evidence: {
              source: "SecPulse Studio local task",
              priority: task.priority || null,
              asset: task.asset || null,
              owner: task.owner || null,
              due: task.due || null,
              risk_score: typeof computeRisk === "function" ? computeRisk(task) : null,
              exploitability: task.exploit || null,
              exposure: task.exposure || null,
              data_factor: task.dataFactor || null,
              controls: task.controls || 0
            },
            remediation: null,
            status: task.status === "Concluída" ? "resolved" : "open"
          }));
          if (tasks.length) {
            const findingsResult = await sb.from("secpulse_findings").insert(tasks);
            if (findingsResult.error) throw findingsResult.error;
          }
          const reportContent = {
            source: "SecPulse Studio local backup",
            version: APP.version,
            synced_at: new Date().toISOString(),
            workspace: { id: workspace.id, name: workspace.name, role: workspace.role },
            tasks: workspace.tasks || [],
            evidence: workspace.evidence || [],
            snapshots: workspace.snaps || [],
            acceptances: workspace.acceptances || [],
            logs: workspace.logs || []
          };
          const reportResult = await sb.from("secpulse_reports").insert({
            scan_id: scanId,
            user_id: user.id,
            title: "Backup SecPulse Studio · " + (workspace.name || "Workspace"),
            format: "json",
            content: reportContent
          });
          if (reportResult.error) throw reportResult.error;
          const auditResult = await sb.from("secpulse_audit_logs").insert({
            user_id: user.id,
            action: "workspace_sync",
            resource_type: "secpulse_scan",
            resource_id: scanId,
            details: {
              workspace_name: workspace.name || null,
              tasks: tasks.length,
              evidence: (workspace.evidence || []).length,
              acceptances: (workspace.acceptances || []).length,
              report: "json_backup",
              sync_fingerprint: fingerprint
            }
          });
          if (auditResult.error) throw auditResult.error;
          const updateResult = await sb.from("secpulse_scans").update({
            status: "completed",
            completed_at: new Date().toISOString()
          }).eq("id", scanId).eq("user_id", user.id);
          if (updateResult.error) throw updateResult.error;
          completed++;
        } catch (workspaceError) {
          await sb.from("secpulse_scans").update({
            status: "failed",
            completed_at: new Date().toISOString(),
            metadata: {
              app: "SecPulse Studio",
              workspace_id: workspace.id,
              sync_fingerprint: fingerprint,
              error: String(workspaceError.message || workspaceError).slice(0, 500)
            }
          }).eq("id", scanId).eq("user_id", user.id);
          throw new Error("Workspace \"" + (workspace.name || "") + "\": " + (workspaceError.message || String(workspaceError)));
        }
      }
      const summary = completed
        ? "Sincronização concluída: " + completed + " workspace(s) novo(s) enviados" + (skipped ? "; " + skipped + " sem alterações ignorado(s)." : ".")
        : "Nenhum envio necessário: os " + skipped + " workspace(s) já estavam sincronizados e sem alterações.";
      setStatus(summary, "ok");
      if (typeof log === "function") log("Sincronização Supabase: " + completed + " novo(s), " + skipped + " ignorado(s)", "sync");
    } catch (err) {
      setStatus("Sincronização interrompida: " + (err.message || String(err)) + ". Verifique o histórico antes de tentar novamente.", "danger");
    } finally {
      syncInProgress = false;
      button.textContent = "Sincronizar workspaces";
      const sessionResult = client ? await client.auth.getSession().catch(() => null) : null;
      const session = sessionResult && sessionResult.data ? sessionResult.data.session : null;
      button.disabled = !session || !$sb("sb-confirm-sync").checked;
    }
  }
  $sb("sb-save-config").addEventListener("click", testConnection);
  $sb("sb-send-link").addEventListener("click", sendLoginLink);
  $sb("sb-signout").addEventListener("click", signOut);
  const headerLogout = document.getElementById("auth-signout-header");
  if (headerLogout) headerLogout.addEventListener("click", signOut);
  $sb("sb-sync-current").addEventListener("click", syncWorkspaces);
  $sb("sb-confirm-sync").addEventListener("change", async () => {
    const sessionResult = client ? await client.auth.getSession().catch(() => null) : null;
    const session = sessionResult && sessionResult.data ? sessionResult.data.session : null;
    $sb("sb-sync-current").disabled = !session || !$sb("sb-confirm-sync").checked;
  });
  fillConfig();
  const cfg = readConfig();
  if (cfg.key) {
    getClient(cfg).then(async (sb) => {
      // Primeiro, permite ao SDK concluir o processamento automático do retorno OAuth.
      let result = await sb.auth.getSession();
      if (result.error) throw result.error;

      // Fallback explícito para retornos Implicit que ainda tragam tokens no fragmento.
      // Os tokens nunca são exibidos, registrados ou enviados a outro serviço.
      if (!result.data.session && location.hash) {
        const params = new URLSearchParams(location.hash.replace(/^#/, ""));
        const accessToken = params.get("access_token");
        const refreshToken = params.get("refresh_token");
        if (accessToken && refreshToken && (params.get("token_type") || "").toLowerCase() === "bearer") {
          const restored = await sb.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });
          if (restored.error) throw restored.error;
          result = { data: { session: restored.data.session }, error: null };
          // Remove credenciais da barra de endereço após persistir a sessão.
          history.replaceState(null, document.title, location.pathname + location.search);
        }
      }

      renderSession(result.data.session);
      if (!result.data.session && (location.search.includes("error=") || location.hash.includes("error="))) {
        const params = new URLSearchParams(location.search || location.hash.replace(/^#/, ""));
        setStatus("O Google retornou um erro de autenticação: " + (params.get("error_description") || params.get("error") || "retorno OAuth inválido"), "danger");
      }
    }).catch((err) => {
      setStatus("Não foi possível recuperar a sessão Google neste navegador: " + (err.message || String(err)), "danger");
    });
  }
})();