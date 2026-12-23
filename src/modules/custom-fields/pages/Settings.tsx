import { Copy, Eye, EyeOff, RefreshCw, RotateCcw } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Button,
  ConfirmationDialog,
  Input,
  PageHeader,
  Select,
} from "../../../components/common";
import { useFieldEngine } from "../../../hooks/useFieldEngine";

export function Settings() {
  const { settings, updateSettings, rotateApiKey, resetAllData, pushToast } =
    useFieldEngine();

  const [orgName, setOrgName] = useState(settings.organizationName);
  const [dateFormat, setDateFormat] = useState(settings.defaultDateFormat);
  const [currency, setCurrency] = useState(settings.defaultCurrency);
  const [retentionDays, setRetentionDays] = useState(
    String(settings.softDeleteRetentionDays),
  );
  const [strictUnique, setStrictUnique] = useState(settings.strictUniqueValidation);
  const [preserveValues, setPreserveValues] = useState(
    settings.preserveValuesOnDeactivate,
  );
  const [webhookEnabled, setWebhookEnabled] = useState(settings.webhookEnabled);
  const [webhookUrl, setWebhookUrl] = useState(settings.webhookUrl);
  const [showKey, setShowKey] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    updateSettings({
      organizationName: orgName.trim() || "Orgalith",
      defaultDateFormat: dateFormat,
      defaultCurrency: currency.trim().toUpperCase() || "USD",
      softDeleteRetentionDays: Math.max(7, Number(retentionDays) || 30),
      strictUniqueValidation: strictUnique,
      preserveValuesOnDeactivate: preserveValues,
      webhookEnabled,
      webhookUrl: webhookUrl.trim(),
    });
  };

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Custom Fields Engine Settings"
        description="Global organization schema defaults, retention policies, webhooks, and API integration."
        actions={
          <Button
            variant="outline"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => setConfirmReset(true)}
          >
            Reset sample data
          </Button>
        }
      />

      <div className="max-w-2xl space-y-5 p-6">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-md border border-border-default bg-white p-5"
        >
          <h2 className="text-[14px] font-semibold text-text-primary">
            Engine Policy &amp; Defaults
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Organization Name"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
            />
            <Input
              label="Organization Scope ID"
              value={settings.organizationId}
              disabled
            />
            <Select
              label="Default Date Format"
              value={dateFormat}
              onChange={(e) => setDateFormat(e.target.value)}
              options={[
                { label: "YYYY-MM-DD (ISO)", value: "YYYY-MM-DD" },
                { label: "DD/MM/YYYY", value: "DD/MM/YYYY" },
                { label: "MM/DD/YYYY", value: "MM/DD/YYYY" },
              ]}
            />
            <Input
              label="Default Currency Code"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            />
          </div>

          <Input
            label="Soft-Delete Retention Window (Days)"
            type="number"
            value={retentionDays}
            onChange={(e) => setRetentionDays(e.target.value)}
          />

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center justify-between rounded-md border border-border-subtle bg-bg-app px-3 py-2.5 text-[12.5px]">
              <span>Enforce strict unique validation across record values</span>
              <input
                type="checkbox"
                checked={strictUnique}
                onChange={(e) => setStrictUnique(e.target.checked)}
                className="h-4 w-4 rounded accent-[#1a63eb]"
              />
            </label>
            <label className="flex items-center justify-between rounded-md border border-border-subtle bg-bg-app px-3 py-2.5 text-[12.5px]">
              <span>Preserve stored values when fields are deactivated</span>
              <input
                type="checkbox"
                checked={preserveValues}
                onChange={(e) => setPreserveValues(e.target.checked)}
                className="h-4 w-4 rounded accent-[#1a63eb]"
              />
            </label>
            <label className="flex items-center justify-between rounded-md border border-border-subtle bg-bg-app px-3 py-2.5 text-[12.5px]">
              <span>Emit webhooks on schema &amp; value changes</span>
              <input
                type="checkbox"
                checked={webhookEnabled}
                onChange={(e) => setWebhookEnabled(e.target.checked)}
                className="h-4 w-4 rounded accent-[#1a63eb]"
              />
            </label>
          </div>

          <Input
            label="Webhook Endpoint URL"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
          />

          <div className="flex justify-end border-t border-border-subtle pt-4">
            <Button type="submit" variant="primary">
              Save engine settings
            </Button>
          </div>
        </form>

        <div className="space-y-3 rounded-md border border-border-default bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[14px] font-semibold text-text-primary">
                REST API Access (Definitions &amp; Values)
              </h2>
              <p className="text-[12px] text-text-muted">
                Used by HRM, CRM, Projects &amp; Finance services to fetch form schemas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => rotateApiKey()}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1a63eb] hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Rotate key</span>
            </button>
          </div>

          <div className="flex items-center justify-between rounded-md border border-border-subtle bg-bg-app px-3 py-2.5">
            <code className="text-[12.5px] text-text-primary">
              {showKey
                ? settings.apiKeyHint
                : `${settings.apiKeyHint.slice(0, 12)}••••••••••••`}
            </code>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowKey((p) => !p)}
                aria-label="Toggle API key visibility"
                className="rounded p-1 text-text-muted hover:bg-white hover:text-text-primary"
              >
                {showKey ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(settings.apiKeyHint);
                  pushToast({ title: "API key copied", variant: "info" });
                }}
                aria-label="Copy API key"
                className="rounded p-1 text-text-muted hover:bg-white hover:text-text-primary"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetAllData}
        title="Reset sample data"
        description="Restore all fields, groups, forms, conditional rules, permissions, values, and audit logs to initial seed defaults?"
        confirmLabel="Reset data"
      />
    </div>
  );
}
