import { findGroupChildrenByChildId, NavContextMenuPatchCallback } from "@api/ContextMenu";
import { Heading } from "@components/Heading";
import { Margins } from "@components/margins";
import { Paragraph } from "@components/Paragraph";
import { openModal } from "@utils/modal";
import definePlugin from "@utils/types";
import { Guild } from "@vencord/discord-types";
import { Menu, React } from "@webpack/common";
import { DataStore } from "@api/index";

import "./styles.css";

import { PLUGIN_VERSION, UPDATE_CHECK_ENABLED } from "./constants";
import { settings } from "./settings";
import { showUpdateModal } from "./components/UpdateModal";
import { CloneModal } from "./components/CloneModal";
import { cloneServer } from "./core/clone";
import { state } from "./store";
import { cleanupContainer } from "./utils/notifications";
import { compareVersions, fetchLatestPluginVersion } from "./utils/helpers";
import { registerDevTools, unregisterDevTools } from "./devTools";


async function checkForUpdates(): Promise<void> {
    if (!UPDATE_CHECK_ENABLED) return;

    try {
        const lastDismissed = await DataStore.get("ServerCloner-dismissed-version") as string | undefined;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        let latestVersion: string;
        try {
            latestVersion = await fetchLatestPluginVersion(controller.signal);
        } finally {
            clearTimeout(timeoutId);
        }

        const comparison = compareVersions(latestVersion, PLUGIN_VERSION);

        if (comparison > 0 && lastDismissed !== latestVersion) {
            showUpdateModal(latestVersion, "A new version is available in the GitHub repository.");
        }
    } catch (e) {
        console.warn("[ServerCloner] Update check failed:", e);
    }
}

const guildContextMenuPatch: NavContextMenuPatchCallback = (children: any[], props: { guild?: Guild; }) => {
    if (!props?.guild) return;

    const group = findGroupChildrenByChildId("privacy", children);
    const menuItem = (
        <Menu.MenuItem
            id="clone-server-pro"
            label="Clone Server"
            action={() => {
                openModal(modalProps => (
                    <CloneModal
                        props={modalProps}
                        guild={props.guild!}
                        onClone={(options) => cloneServer(props.guild!, options)}
                    />
                ));
            }}
        />
    );

    if (group) {
        group.push(menuItem);
    } else {
        children.push(<Menu.MenuGroup>{menuItem}</Menu.MenuGroup>);
    }
};

export default definePlugin({
    name: "ServerClonerFresh",
    description: "Copies channels, roles, permission overwrites, community settings, and selected assets to a new orexisting server",
    authors: [{ name: "TurboLive", id: 1421925898197799134n }],
    tags: ["Utility", "Customisation"],
    settings,
    settingsAboutComponent: () => (
        <>
            <Heading className={Margins.bottom8}>How to use</Heading>
            <Paragraph>
                Right-click the server you want to copy in the server list, then select "Clone Server". Choose a destination and the items to copy in the dialog. The plugin never deletes channels or roles; selected server settings, onboarding, or @everyone permissions can replace destination values.
            </Paragraph>
        </>
    ),

    start() {
        state.settings = settings;
        setTimeout(() => checkForUpdates(), 5000);
        registerDevTools();
    },



    stop() {
        unregisterDevTools();
        cleanupContainer();

        if (state.abortController) {
            state.abortController.abort();
            state.abortController = null;
        }
        state.isCloning = false;
        state.mainProgressNotificationId = null;
        state.currentCloneGuildId = null;
        state.skipRolesCallback = null;
    },

    patches: [
        {
            find: '"GuildChannelStore"',
            replacement: [
                {
                    match: /isChannelGated\(.+?\)(?=&&)/,
                    replace: (m: string) => `${m}&&false`
                }
            ]
        }
    ],

    contextMenus: {
        "guild-context": guildContextMenuPatch,
        "guild-header-popout": guildContextMenuPatch
    }
});