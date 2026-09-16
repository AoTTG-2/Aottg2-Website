import { useMemo, useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@aottg2/ui";

const HEADER_NAME = "X-API-Key";

const DENIED = [
  "Signing in, refreshing tokens, or password reset (/v1/auth/*)",
  "Changing your password (/v1/me/password)",
  "Deleting your own account (DELETE /v1/me)",
  "Managing API keys (/v1/admin/api-keys) — use the web admin for that",
];

function useApiBaseUrl() {
  return useMemo(() => {
    const configured = (import.meta.env.VITE_AUTH_API_BASE_URL ?? "").replace(/\/$/, "");
    if (configured.startsWith("http")) return `${configured}/v1`;
    return `${window.location.origin}${configured}/v1`;
  }, []);
}

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-md border border-border bg-muted/40 p-3 text-xs leading-relaxed">
        <code className="font-mono">{code}</code>
      </pre>
      <Button
        type="button"
        variant="secondary"
        className="absolute right-2 top-2 h-7 gap-1 px-2 text-xs"
        onClick={copy}
      >
        {copied ? <FiCheck /> : <FiCopy />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}

export function ApiKeyUsageGuide() {
  const baseUrl = useApiBaseUrl();
  const [language, setLanguage] = useState<"curl" | "javascript" | "python" | "csharp">("curl");

  const samples: Record<typeof language, string> = {
    curl: `curl -H "${HEADER_NAME}: aok_your_key_here" \\
  ${baseUrl}/me`,

    javascript: `const response = await fetch("${baseUrl}/me", {
  headers: { "${HEADER_NAME}": process.env.AOTTG2_API_KEY },
});

const profile = await response.json();`,

    python: `import os, requests

response = requests.get(
    "${baseUrl}/me",
    headers={"${HEADER_NAME}": os.environ["AOTTG2_API_KEY"]},
)

profile = response.json()`,

    csharp: `using var http = new HttpClient();
http.DefaultRequestHeaders.Add("${HEADER_NAME}", Environment.GetEnvironmentVariable("AOTTG2_API_KEY"));

var profile = await http.GetStringAsync("${baseUrl}/me");`,
  };

  const languages: { id: typeof language; label: string }[] = [
    { id: "curl", label: "curl" },
    { id: "javascript", label: "JavaScript" },
    { id: "python", label: "Python" },
    { id: "csharp", label: "C#" },
  ];

  return (
    <Card className="border-border bg-card text-card-foreground">
      <CardHeader>
        <CardTitle>How to use an API key</CardTitle>
        <CardDescription className="mt-2">
          Send the key in the <code className="font-mono">{HEADER_NAME}</code> header. No login, no token refresh, no expiry
          handling — the key works until it expires or you revoke it.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {languages.map((item) => (
              <Button
                key={item.id}
                type="button"
                variant={language === item.id ? "default" : "secondary"}
                className="h-8 px-3 text-xs"
                onClick={() => setLanguage(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <CodeBlock code={samples[language]} />
        </div>

        <div className="space-y-2">
          <div className="font-medium">What the key can do</div>
          <p className="text-sm text-muted-foreground">
            Exactly what your account can do, nothing more. It reads your live roles and permissions on every request, so if your
            permissions change the key changes with them. Point it at any endpoint you can reach in this admin panel — for example{" "}
            <code className="font-mono text-xs">GET /admin/accounts</code>,{" "}
            <code className="font-mono text-xs">GET /admin/analytics</code>, or{" "}
            <code className="font-mono text-xs">GET /changelog</code>.
          </p>
        </div>

        <div className="space-y-2">
          <div className="font-medium">What it deliberately cannot do</div>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {DENIED.map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden="true">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">
            A key cannot mint a login session or create more keys, so a leaked key cannot outlive the revoke button.
          </p>
        </div>

        <div className="space-y-2">
          <div className="font-medium">Keeping it safe</div>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Store it in an environment variable or secret manager, never in source control or a browser.</span></li>
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Give each integration its own key so you can revoke one without breaking the rest.</span></li>
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Set an expiry, and rotate with a grace window when you need to swap secrets without downtime.</span></li>
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Check <strong>Last used</strong> in the table below — a key that is never used should be deleted.</span></li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-md border border-border p-3">
          <Badge variant="secondary">Rate limit</Badge>
          <span className="text-sm text-muted-foreground">
            Requests made with a key get their own budget of 600 requests per minute, separate from browser sessions.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
