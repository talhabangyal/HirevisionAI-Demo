#ifdef HV_PLATFORM_LINUX

#include "lockdown.h"

#include <gtk/gtk.h>
#include <webkit2/webkit2.h>
#include <algorithm>
#include <filesystem>
#include <fstream>
#include <iostream>

namespace {

const std::vector<std::string> kBlockedLinuxApps = {
    "obs",
    "anydesk",
    "teamviewer",
    "discord",
    "simplescreenrecorder",
    "kazam",
};

gboolean onKeyPress(GtkWidget*, GdkEventKey* event, gpointer) {
    const bool ctrl = (event->state & GDK_CONTROL_MASK) != 0;
    const bool alt = (event->state & GDK_MOD1_MASK) != 0;

    // Block Alt+Tab, Alt+F4, Ctrl+C/V/X, PrintScreen, F12
    if (alt && (event->keyval == GDK_KEY_Tab || event->keyval == GDK_KEY_F4)) {
        return TRUE;
    }
    if (ctrl && (event->keyval == GDK_KEY_c || event->keyval == GDK_KEY_C ||
                 event->keyval == GDK_KEY_v || event->keyval == GDK_KEY_V ||
                 event->keyval == GDK_KEY_x || event->keyval == GDK_KEY_X)) {
        return TRUE;
    }
    if (event->keyval == GDK_KEY_Print || event->keyval == GDK_KEY_F12) {
        return TRUE;
    }
    return FALSE;
}

} // namespace

namespace hirevision {

bool LockdownManager::enableKioskLockdown() {
    return gtk_init_check(nullptr, nullptr) == TRUE;
}

void LockdownManager::disableKioskLockdown() {
    // GTK exits cleanly when main loop ends
}

void LockdownManager::clearSystemClipboard() {
    GtkClipboard* clipboard = gtk_clipboard_get(GDK_SELECTION_CLIPBOARD);
    if (clipboard) {
        gtk_clipboard_clear(clipboard);
    }
}

ProcessAuditResult LockdownManager::auditRunningProcesses() {
    ProcessAuditResult result;
    namespace fs = std::filesystem;

    try {
        for (const auto& entry : fs::directory_iterator("/proc")) {
            if (!entry.is_directory()) continue;
            std::ifstream commFile(entry.path() / "comm");
            if (!commFile) continue;
            std::string comm;
            std::getline(commFile, comm);
            std::transform(comm.begin(), comm.end(), comm.begin(), ::tolower);
            for (const auto& blocked : kBlockedLinuxApps) {
                if (comm == blocked) {
                    result.clean = false;
                    result.blockedProcesses.push_back(comm);
                }
            }
        }
    } catch (...) {
        // Ignore transient /proc entries
    }

    return result;
}

std::string LockdownManager::platformName() {
    return "linux";
}

int LockdownManager::launchLockedWebView(const std::string& targetUrl) {
    GtkWidget* window = gtk_window_new(GTK_WINDOW_TOPLEVEL);
    gtk_window_set_title(GTK_WINDOW(window), "HireVision AI — Locked Interview Environment");
    gtk_window_set_decorated(GTK_WINDOW(window), FALSE);
    gtk_window_set_keep_above(GTK_WINDOW(window), TRUE);
    gtk_window_fullscreen(GTK_WINDOW(window));

    WebKitWebView* webView = WEBKIT_WEB_VIEW(webkit_web_view_new());
    webkit_web_view_load_uri(webView, targetUrl.c_str());

    gtk_container_add(GTK_CONTAINER(window), GTK_WIDGET(webView));
    g_signal_connect(window, "key-press-event", G_CALLBACK(onKeyPress), nullptr);
    g_signal_connect(window, "destroy", G_CALLBACK(gtk_main_quit), nullptr);

    gtk_widget_show_all(window);
    gtk_main();
    return 0;
}

} // namespace hirevision

#endif
