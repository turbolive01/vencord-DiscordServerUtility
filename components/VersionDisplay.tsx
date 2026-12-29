import { React } from "@webpack/common";
import { compareVersions, fetchLatestPluginVersion } from "../utils/helpers";
import { showUpdateModal } from "./UpdateModal";
import { PLUGIN_VERSION } from "../constants";

type UpdateStatus = "idle" | "checking" | "up-to-date" | "available" | "failed";

export const VersionDisplay = () => {
    const [status, setStatus]           = React.useState<UpdateStatus>("idle");
    const [latestVer, setLatestVer]     = React.useState<string | null>(null);

    const checkUpdate = React.useCallback(async () => {
        setStatus("checking");
        try {
            const controller = new AbortController();
            const timeoutId  = setTimeout(() => controller.abort(), 5000);

            let latestRelease;
            try {
                latestRelease = await fetchLatestPluginVersion(controller.signal);
            } finally {
                clearTimeout(timeoutId);
            }

            if (compareVersions(latestRelease.version, PLUGIN_VERSION) > 0) {
                setLatestVer(latestRelease.version);
                setStatus("available");
                setTimeout(() => showUpdateModal(latestRelease.version, latestRelease.notes), 500);
            } else {
                setStatus("up-to-date");
            }
        } catch {
            setStatus("failed");
        }
    }, []);

    const statusLabel = React.useMemo(() => {
        switch (status) {
            case "checking":   return { text: "Checking...",              color: "var(--text-muted)" };
            case "up-to-date": return { text: "You're up to date!",       color: "var(--text-positive)" };
            case "available":  return { text: `Update available: v${latestVer}`, color: "#ffaa00" };
            case "failed":     return { text: "Check failed",             color: "var(--status-danger)" };
            default:           return null;
        }
    }, [status, latestVer]);

    return (
        <div style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "16px",
            marginTop: "16px",
        }}>
            <div>
                <div style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-normal)" }}>
                    ServerCloner
                </div>
                <div style={{ fontSize: "14px", color: "var(--text-normal)", marginTop: "3px", display: "flex", alignItems: "center", gap: "4px" }}>
                    <span>v{PLUGIN_VERSION}</span>
                    {statusLabel && (
                        <span style={{ color: statusLabel.color }}>• {statusLabel.text}</span>
                    )}
                </div>
            </div>

            <button
                onClick={checkUpdate}
                disabled={status === "checking"}
                style={{
                    padding: "10px 16px",
                    borderRadius: "8px",
                    border: "none",
                    background: status === "checking" ? "var(--background-modifier-accent)" : "#5865f2",
                    color: "white",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: status === "checking" ? "not-allowed" : "pointer",
                    opacity: status === "checking" ? 0.65 : 1,
                    transition: "background 0.15s ease, opacity 0.15s ease",
                }}
            >
                {status === "checking" ? "Checking…" : "Check for Updates"}
            </button>
        </div>
    );
};