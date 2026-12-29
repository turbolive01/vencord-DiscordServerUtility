import { React, GuildStore, GuildRoleStore, UserStore, RestAPI } from "@webpack/common";
import { Button } from "@components/Button";
import { openModal } from "@utils/modal";
import { Guild } from "@vencord/discord-types";
import { CloneOptions } from "../types";
import { extractChannels } from "../utils/api";
import { getTheme, Theme } from "@utils/discord";

interface ModalProps {
    transitionState: number;
    onClose: () => void;
}

function ModalRoot({ children, className, onClose }: { children: React.ReactNode; className?: string; onClose?: () => void }) {
    return (
        <div
            className={className}
            onMouseDown={e => {
                if (e.target === e.currentTarget && onClose) onClose();
            }}
            style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.75)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 99999,
                padding: "16px",
                pointerEvents: "auto",
            }}
        >
            <div
                onMouseDown={e => e.stopPropagation()}
                onClick={e => e.stopPropagation()}
                style={{
                    backgroundColor: "var(--background-primary, #313338)",
                    color: "var(--text-normal, #dbdee1)",
                    borderRadius: "12px",
                    width: "100%",
                    maxWidth: "500px",
                    maxHeight: "88vh",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.5)",
                    border: "1px solid var(--background-modifier-accent, rgba(255,255,255,0.08))",
                    overflow: "hidden",
                    pointerEvents: "auto",
                }}
            >
                {children}
            </div>
        </div>
    );
}

function ModalHeader({ children }: { children: React.ReactNode }) {
    return (
        <div
            style={{
                padding: "16px 20px",
                borderBottom: "1px solid var(--background-modifier-accent, rgba(255,255,255,0.08))",
                fontSize: "18px",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
            }}
        >
            {children}
        </div>
    );
}

function ModalContent({ children }: { children: React.ReactNode }) {
    return (
        <div
            style={{
                padding: "12px 20px",
                overflowY: "auto",
                flex: 1,
            }}
        >
            {children}
        </div>
    );
}

function ModalFooter({ children }: { children: React.ReactNode }) {
    return (
        <div
            style={{
                padding: "14px 20px",
                backgroundColor: "var(--background-secondary, #2b2d31)",
                borderTop: "1px solid var(--background-modifier-accent, rgba(255,255,255,0.08))",
            }}
        >
            {children}
        </div>
    );
}

function SafeCheckbox({
    value,
    onChange,
    disabled,
    children,
}: {
    value: boolean;
    onChange: (_: any, val: boolean) => void;
    disabled?: boolean;
    children: React.ReactNode;
}) {
    return (
        <label
            style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                padding: "8px 0",
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.5 : 1,
                userSelect: "none",
            }}
        >
            <input
                type="checkbox"
                checked={value}
                disabled={disabled}
                onChange={e => onChange(e, e.target.checked)}
                style={{
                    width: "18px",
                    height: "18px",
                    marginTop: "2px",
                    accentColor: "#5865f2",
                    cursor: disabled ? "not-allowed" : "pointer",
                }}
            />
            <div style={{ flex: 1 }}>{children}</div>
        </label>
    );
}

function ConfirmOverwriteModal({
    props,
    targetName,
    sourceName,
    deletingText,
    onConfirm,
}: {
    props: ModalProps;
    targetName: string;
    sourceName: string;
    deletingText: string;
    onConfirm: () => void;
}) {
    const themeClass = getTheme() === Theme.Light ? "theme-light" : "theme-dark";
    return (
        <ModalRoot onClose={props.onClose} className={themeClass}>
            <ModalHeader>
                <span className="sc-modal-title" style={{ color: "var(--status-danger)" }}>
                    Confirm Overwrite
                </span>
            </ModalHeader>

            <ModalContent>
                <div className="sc-modal-text" style={{ padding: "8px 0" }}>
                    <p>
                        This will <strong style={{ color: "var(--status-danger)" }}>permanently delete</strong> all{" "}
                        {deletingText} in <strong>{targetName}</strong> and replace them with data from{" "}
                        <strong>{sourceName}</strong>.
                    </p>
                    <p className="sc-modal-subtext" style={{ marginTop: "12px" }}>This action cannot be undone.</p>
                </div>
            </ModalContent>
            <ModalFooter>
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                    <Button variant="secondary" onClick={props.onClose}>
                        Cancel
                    </Button>
                    <Button
                        variant="dangerPrimary"
                        onClick={() => {
                            onConfirm();
                            props.onClose();
                        }}
                    >
                        Delete &amp; Overwrite
                    </Button>
                </div>
            </ModalFooter>
        </ModalRoot>
    );
}

function BoostWarning({
    guild,
    targetGuildId,
    sourceStickersCount,
    sourceSoundsCount,
}: {
    guild: Guild;
    targetGuildId: string | null;
    ownedGuilds: Guild[];
    sourceStickersCount: number;
    sourceSoundsCount: number;
}) {
    const boostFeatures = React.useMemo(() => {
        const features: string[] = [];
        if ((guild as any).banner) features.push("Server Banner (Level 2)");
        if ((guild as any).splash) features.push("Invite Splash (Level 2)");
        const roles = GuildRoleStore.getSortedRoles(guild.id) || [];
        if (roles.some((r: any) => r.icon)) features.push("Role Icons (Level 2)");
        if (((guild as any).premiumTier || 0) >= 1) features.push("High Bitrate Voice (Level 1+)");
        if (sourceStickersCount > 0) features.push(`Custom Stickers (${sourceStickersCount} items)`);
        if (sourceSoundsCount > 0) features.push(`Soundboard Sounds (${sourceSoundsCount} items)`);
        return features;
    }, [guild.id, sourceStickersCount, sourceSoundsCount]);

    if (boostFeatures.length === 0) return null;

    const sourceTier = (guild as any).premiumTier || 0;
    const targetGuild = targetGuildId ? GuildStore.getGuild(targetGuildId) : null;
    const targetTier = targetGuild ? (targetGuild as any).premiumTier || 0 : 0;
    const isNewServer = !targetGuildId;

    if (!isNewServer && targetTier >= sourceTier && targetTier >= 3) return null;

    return (
        <div style={{
            background: "rgba(250,166,26,0.06)",
            border: "1px solid rgba(250,166,26,0.22)",
            padding: "12px",
            borderRadius: "8px",
        }}>
            <strong className="sc-modal-title-bold" style={{ display: "block", marginBottom: "6px", color: "#faa61a" }}>
                Boost-Dependent Features:
            </strong>
            <div className="sc-modal-text" style={{ lineHeight: 1.6 }}>
                {boostFeatures.map((f, i) => <div key={i}>• {f}</div>)}
            </div>
            <div className="sc-modal-subtext" style={{ marginTop: "8px", fontStyle: "italic", color: "#faa61a" }}>
                {isNewServer
                    ? "New servers start at Level 0 (max 5 stickers, 8 soundboard slots). Remaining items will be skipped."
                    : `Target server is Level ${targetTier} (max ${targetTier === 0 ? 5 : targetTier === 1 ? 15 : targetTier === 2 ? 30 : 60} stickers, ${targetTier === 0 ? 8 : targetTier === 1 ? 24 : targetTier === 2 ? 36 : 48} sounds).`}
            </div>
        </div>
    );
}

function ModeButton({
    label,
    active,
    color,
    onClick,
}: {
    label: string;
    active: boolean;
    color: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            style={{
                flex: 1,
                padding: "10px",
                borderRadius: "8px",
                border: `2px solid ${active ? color : "var(--background-modifier-accent)"}`,
                background: active ? `${color}22` : "var(--background-secondary)",
                color: active ? color : "var(--text-muted)",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "13px",
                fontFamily: "var(--font-primary), 'gg sans', sans-serif",
                transition: "border-color 0.15s ease, background 0.15s ease, color 0.15s ease",
            }}
        >
            {label}
        </button>
    );
}

export const CloneModal = ({
    props,
    guild,
    onClone,
    initialOptions,
}: {
    props: ModalProps;
    guild: Guild;
    onClone: (options: CloneOptions) => void;
    initialOptions?: Partial<CloneOptions>;
}) => {
    const [cloneChannels, setCloneChannels]       = React.useState(initialOptions?.cloneChannels ?? true);
    const [cloneRoles, setCloneRoles]             = React.useState(initialOptions?.cloneRoles ?? true);
    const [cloneOnboarding, setCloneOnboarding]   = React.useState(initialOptions?.cloneOnboarding ?? true);
    const [cloneSystemFlags, setCloneSystemFlags] = React.useState(initialOptions?.cloneSystemFlags ?? true);
    const [cloneStickers, setCloneStickers]       = React.useState(initialOptions?.cloneStickers ?? true);
    const [cloneSoundboard, setCloneSoundboard]   = React.useState(initialOptions?.cloneSoundboard ?? true);
    const [resumeMode, setResumeMode]             = React.useState(initialOptions?.resumeMode ?? false);
    const [targetGuildId, setTargetGuildId]       = React.useState<string | null>(null);
    const [sourceStickersCount, setSourceStickersCount] = React.useState(0);
    const [sourceSoundsCount, setSourceSoundsCount] = React.useState(0);

    React.useEffect(() => {
        RestAPI.get({ url: `/guilds/${guild.id}/stickers` }).then((resp: any) => {
            const list = resp.body || [];
            setSourceStickersCount(list.length);
        }).catch(() => {});

        RestAPI.get({ url: `/guilds/${guild.id}/soundboard-sounds` }).then((resp: any) => {
            const list = resp.body?.items || resp.body || [];
            setSourceSoundsCount(list.length);
        }).catch(() => {});
    }, [guild.id]);

    const canOnboarding = cloneChannels && cloneRoles;

    React.useEffect(() => {
        if (!canOnboarding) setCloneOnboarding(false);
    }, [canOnboarding]);

    const ownedGuilds = React.useMemo(
        () =>
            (Object.values(GuildStore.getGuilds()) as Guild[]).filter(
                g => g.id !== guild.id && g.ownerId === UserStore.getCurrentUser()?.id
            ),
        [guild.id]
    );

    const nothingSelected = !cloneChannels && !cloneRoles && !cloneOnboarding && !cloneSystemFlags && !cloneStickers && !cloneSoundboard;

    const itemSummaryStr = React.useMemo(() => {
        const roleCount     = cloneRoles    ? (GuildRoleStore.getSortedRoles(guild.id) || []).filter((r: any) => r.name !== "@everyone").length : 0;
        const channelCount  = cloneChannels ? extractChannels(guild.id, true).length : 0;
        const stickerEst    = cloneStickers ? sourceStickersCount : 0;
        const soundboardEst = cloneSoundboard ? sourceSoundsCount : 0;

        const parts: string[] = [];
        if (roleCount > 0) parts.push(`${roleCount} roles`);
        if (channelCount > 0) parts.push(`${channelCount} channels`);
        if (stickerEst > 0) parts.push(`${stickerEst} stickers`);
        if (soundboardEst > 0) parts.push(`${soundboardEst} sounds`);

        return parts.length > 0 ? parts.join(", ") : "None";
    }, [guild.id, cloneRoles, cloneChannels, cloneStickers, cloneSoundboard, sourceStickersCount, sourceSoundsCount]);

    const handleTargetChange = React.useCallback((v: string) => {
        setTargetGuildId(v === "new" ? null : v);
        if (v === "new") setResumeMode(false);
    }, []);

    const handleClone = React.useCallback(() => {
        if (nothingSelected) return;

        if (targetGuildId && !resumeMode) {
            const targetName    = ownedGuilds.find((g: Guild) => g.id === targetGuildId)?.name ?? "the target server";
            const deletingParts: string[] = [];
            if (cloneChannels) deletingParts.push("channels");
            if (cloneRoles)    deletingParts.push("roles");
            if (cloneStickers) deletingParts.push("stickers");
            if (cloneSoundboard) deletingParts.push("soundboard sounds");

            props.onClose();
            openModal((confirmProps: ModalProps) => (
                <ConfirmOverwriteModal
                    props={confirmProps}
                    targetName={targetName}
                    sourceName={guild.name}
                    deletingText={deletingParts.join(", ")}
                    onConfirm={() =>
                        onClone({ cloneChannels, cloneRoles, cloneOnboarding, cloneSystemFlags, cloneStickers, cloneSoundboard, resumeMode: false, targetGuildId })
                    }
                />
            ));
        } else {
            onClone({ cloneChannels, cloneRoles, cloneOnboarding, cloneSystemFlags, cloneStickers, cloneSoundboard, resumeMode, targetGuildId });
            props.onClose();
        }
    }, [nothingSelected, targetGuildId, resumeMode, cloneChannels, cloneRoles, cloneOnboarding, cloneSystemFlags, cloneStickers, cloneSoundboard, guild.name, ownedGuilds, onClone, props]);

    const selectOptions = React.useMemo(
        () => [
            { value: "new", label: "Create New Server" },
            ...ownedGuilds.map((g: Guild) => ({ value: g.id, label: g.name })),
        ],
        [ownedGuilds]
    );

    const selectValue = targetGuildId ?? "new";
    const themeClass = getTheme() === Theme.Light ? "theme-light" : "theme-dark";

    return (
        <ModalRoot onClose={props.onClose} className={themeClass}>
            <ModalHeader>
                <span className="sc-modal-title">
                    Clone Server: {guild.name}
                </span>
            </ModalHeader>

            <ModalContent>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "8px 0" }}>

                    <div>
                        <span className="sc-modal-label" style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
                            Clone To:
                        </span>
                        <select
                            value={selectValue}
                            onChange={e => handleTargetChange(e.target.value)}
                            style={{
                                width: "100%",
                                padding: "10px",
                                borderRadius: "8px",
                                background: "var(--input-background, #1e1f22)",
                                color: "var(--text-normal, #dbdee1)",
                                border: "1px solid var(--background-modifier-accent, rgba(255,255,255,0.12))",
                                fontSize: "14px",
                            }}
                        >
                            {selectOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        {targetGuildId && !resumeMode && (
                            <div className="sc-modal-subtext" style={{ color: "var(--status-danger)", marginTop: "6px", fontWeight: 600 }}>
                                Warning: Selected items in the target server will be deleted and replaced!
                            </div>
                        )}
                        {targetGuildId && resumeMode && (
                            <div className="sc-modal-subtext" style={{ color: "var(--text-positive)", marginTop: "6px", fontWeight: 600 }}>
                                Resume mode: Only missing items will be added, nothing will be deleted.
                            </div>
                        )}
                    </div>

                    {targetGuildId && (
                        <div style={{ display: "flex", gap: "8px" }}>
                            <ModeButton
                                label="Overwrite"
                                active={!resumeMode}
                                color="#5865f2"
                                onClick={() => setResumeMode(false)}
                            />
                            <ModeButton
                                label="Resume"
                                active={resumeMode}
                                color="#43b581"
                                onClick={() => setResumeMode(true)}
                            />
                        </div>
                    )}

                    <div className="sc-modal-note-box">
                        <strong>Note:</strong>{" "}
                        Server Icon, Name, Banner, Splash, Description
                        {cloneSystemFlags ? ", and System Channel Flags" : ""} will always be cloned.
                    </div>

                    <div>
                        <span className="sc-modal-label" style={{ fontWeight: 600 }}>
                            Core:
                        </span>
                        <SafeCheckbox value={cloneChannels} onChange={(_: any, val: boolean) => setCloneChannels(val)}>
                            <span className="sc-modal-title-bold" style={{ fontWeight: 500 }}>Channels</span>
                            <span className="sc-modal-subtext" style={{ display: "block", marginTop: "2px", fontSize: "12px", opacity: 0.75 }}>
                                All channel types with topics, positions, and settings
                            </span>
                        </SafeCheckbox>

                        <SafeCheckbox value={cloneRoles} onChange={(_: any, val: boolean) => setCloneRoles(val)}>
                            <span className="sc-modal-title-bold" style={{ fontWeight: 500 }}>Roles</span>
                            <span className="sc-modal-subtext" style={{ display: "block", marginTop: "2px", fontSize: "12px", opacity: 0.75 }}>
                                With permissions, colors, and icons
                            </span>
                        </SafeCheckbox>
                    </div>

                    <div>
                        <span className="sc-modal-label" style={{ fontWeight: 600 }}>
                            Assets:
                        </span>
                        <SafeCheckbox value={cloneStickers} onChange={(_: any, val: boolean) => setCloneStickers(val)}>
                            <span className="sc-modal-title-bold" style={{ fontWeight: 500 }}>Stickers</span>
                            <span className="sc-modal-subtext" style={{ display: "block", marginTop: "2px", fontSize: "12px", opacity: 0.75 }}>
                                Custom stickers (limited by boost level)
                            </span>
                        </SafeCheckbox>

                        <SafeCheckbox value={cloneSoundboard} onChange={(_: any, val: boolean) => setCloneSoundboard(val)}>
                            <span className="sc-modal-title-bold" style={{ fontWeight: 500 }}>Soundboard</span>
                            <span className="sc-modal-subtext" style={{ display: "block", marginTop: "2px", fontSize: "12px", opacity: 0.75 }}>
                                Custom soundboard sounds (limited by boost level)
                            </span>
                        </SafeCheckbox>
                    </div>

                    <div>
                        <span className="sc-modal-label" style={{ fontWeight: 600 }}>
                            Server Settings:
                        </span>

                        <SafeCheckbox
                            value={cloneOnboarding}
                            onChange={(_: any, val: boolean) => setCloneOnboarding(val)}
                            disabled={!canOnboarding}
                        >
                            <span className="sc-modal-title-bold" style={{ fontWeight: 500 }}>
                                Onboarding
                            </span>
                            <span className="sc-modal-subtext" style={{ display: "block", marginTop: "2px", fontSize: "12px", opacity: 0.75 }}>
                                {canOnboarding
                                    ? "Welcome prompts, default channels, and customization"
                                    : "Requires both Channels and Roles"}
                            </span>
                        </SafeCheckbox>

                        <SafeCheckbox value={cloneSystemFlags} onChange={(_: any, val: boolean) => setCloneSystemFlags(val)}>
                            <span className="sc-modal-title-bold" style={{ fontWeight: 500 }}>System Channel Flags</span>
                            <span className="sc-modal-subtext" style={{ display: "block", marginTop: "2px", fontSize: "12px", opacity: 0.75 }}>
                                Join/boost notification toggles
                            </span>
                        </SafeCheckbox>
                    </div>

                    <BoostWarning guild={guild} targetGuildId={targetGuildId} ownedGuilds={ownedGuilds} sourceStickersCount={sourceStickersCount} sourceSoundsCount={sourceSoundsCount} />

                </div>
            </ModalContent>

            <ModalFooter>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "100%" }}>
                    {!nothingSelected && (
                        <div className="sc-modal-estimate-box">
                            <span>Selected items: <strong>{itemSummaryStr}</strong></span>
                        </div>
                    )}

                    <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                        <Button variant="secondary" onClick={props.onClose}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleClone} disabled={nothingSelected}>
                            {targetGuildId
                                ? resumeMode ? "Resume Clone" : "Overwrite & Clone"
                                : "Create & Clone"}
                        </Button>
                    </div>
                </div>
            </ModalFooter>
        </ModalRoot>
    );
};
