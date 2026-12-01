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
    const bool hasDisallowedModifier =
        (event->state & (GDK_CONTROL_MASK | GDK_MOD1_MASK | GDK_SUPER_MASK | GDK_META_MASK)) != 0;
    if (hasDisallowedModifier) {
        return TRUE;
    }

    const guint k = event->keyval;
    const bool isAlpha = (k >= GDK_KEY_a && k <= GDK_KEY_z) || (k >= GDK_KEY_A && k <= GDK_KEY_Z);
    const bool isDigit = (k >= GDK_KEY_0 && k <= GDK_KEY_9) || (k >= GDK_KEY_KP_0 && k <= GDK_KEY_KP_9);
    const bool isControlAllowed =
        k == GDK_KEY_Return ||
        k == GDK_KEY_KP_Enter ||
        k == GDK_KEY_space ||
        k == GDK_KEY_Shift_L ||
        k == GDK_KEY_Shift_R ||
        k == GDK_KEY_Caps_Lock;

    if (isAlpha || isDigit || isControlAllowed) {
        return FALSE;
    }
    return TRUE;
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
    gtk_window_set_title(GTK_WINDOW(window), "HireVision AI Lockdown — Developed by HireVision AI");
    gtk_window_set_decorated(GTK_WINDOW(window), FALSE);
    gtk_window_set_keep_above(GTK_WINDOW(window), TRUE);
    gtk_window_fullscreen(GTK_WINDOW(window));

    GtkWidget* overlay = gtk_overlay_new();
    WebKitWebView* webView = WEBKIT_WEB_VIEW(webkit_web_view_new());
    webkit_web_view_load_uri(webView, targetUrl.c_str());
    gtk_container_add(GTK_CONTAINER(overlay), GTK_WIDGET(webView));

    // Bottom-right Power button to close the locked desktop app
    GtkWidget* powerBtn = gtk_button_new_with_label("⏻");
    gtk_widget_set_size_request(powerBtn, 52, 52);
    gtk_widget_set_halign(powerBtn, GTK_ALIGN_END);
    gtk_widget_set_valign(powerBtn, GTK_ALIGN_END);
    gtk_widget_set_margin_end(powerBtn, 22);
    gtk_widget_set_margin_bottom(powerBtn, 22);
    gtk_widget_set_tooltip_text(powerBtn, "Close HireVision Lockdown App (Developed by HireVision AI)");

    GtkCssProvider* css = gtk_css_provider_new();
    gtk_css_provider_load_from_data(
        css,
        "button { background: #0f172a; color: #ffffff; border-radius: 9999px; font-size: 20px; border: 2px solid #334155; } "
        "button:hover { background: #dc2626; border-color: #f87171; }",
        -1,
        nullptr
    );
    gtk_style_context_add_provider(
        gtk_widget_get_style_context(powerBtn),
        GTK_STYLE_PROVIDER(css),
        GTK_STYLE_PROVIDER_PRIORITY_APPLICATION
    );
    g_object_unref(css);
    g_signal_connect(powerBtn, "clicked", G_CALLBACK(gtk_main_quit), nullptr);

    gtk_overlay_add_overlay(GTK_OVERLAY(overlay), powerBtn);
    gtk_container_add(GTK_CONTAINER(window), overlay);
    g_signal_connect(window, "key-press-event", G_CALLBACK(onKeyPress), nullptr);
    g_signal_connect(window, "destroy", G_CALLBACK(gtk_main_quit), nullptr);

    gtk_widget_show_all(window);
    gtk_main();
    return 0;
}

} // namespace hirevision

#endif
