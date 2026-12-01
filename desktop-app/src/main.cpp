#include "lockdown.h"

#include <chrono>
#include <cstdlib>
#include <iostream>
#include <sstream>

#ifdef HV_PLATFORM_WINDOWS
#include <windows.h>
#endif

namespace {

bool parseProtocolUri(const std::string& uri, std::string& outCode, std::string& outToken) {
    // Expected format: hirevision://interview/<interviewCode>?token=<accessToken>
    const std::string prefix = "hirevision://interview/";
    if (uri.rfind(prefix, 0) != 0) {
        return false;
    }

    std::string rest = uri.substr(prefix.size());
    auto qPos = rest.find('?');
    if (qPos == std::string::npos) {
        outCode = rest;
        return !outCode.empty();
    }

    outCode = rest.substr(0, qPos);
    std::string query = rest.substr(qPos + 1);
    const std::string tokenKey = "token=";
    auto tPos = query.find(tokenKey);
    if (tPos != std::string::npos) {
        std::string tail = query.substr(tPos + tokenKey.size());
        auto ampPos = tail.find('&');
        outToken = (ampPos == std::string::npos) ? tail : tail.substr(0, ampPos);
    }

    return !outCode.empty();
}

int registerProtocolHandler(const char* exePath) {
#ifdef HV_PLATFORM_WINDOWS
    std::string exe(exePath ? exePath : "HireVisionLockdown.exe");
    HKEY hKey = nullptr;
    if (RegCreateKeyExA(HKEY_CURRENT_USER, "Software\\Classes\\hirevision", 0, nullptr, 0, KEY_WRITE, nullptr, &hKey, nullptr) == ERROR_SUCCESS) {
        const char* desc = "URL:HireVision AI Interview Protocol";
        RegSetValueExA(hKey, nullptr, 0, REG_SZ, reinterpret_cast<const BYTE*>(desc), static_cast<DWORD>(strlen(desc) + 1));
        const char* empty = "";
        RegSetValueExA(hKey, "URL Protocol", 0, REG_SZ, reinterpret_cast<const BYTE*>(empty), 1);
        RegCloseKey(hKey);
    }
    HKEY hCmd = nullptr;
    if (RegCreateKeyExA(HKEY_CURRENT_USER, "Software\\Classes\\hirevision\\shell\\open\\command", 0, nullptr, 0, KEY_WRITE, nullptr, &hCmd, nullptr) == ERROR_SUCCESS) {
        std::string cmd = "\"" + exe + "\" \"%1\"";
        RegSetValueExA(hCmd, nullptr, 0, REG_SZ, reinterpret_cast<const BYTE*>(cmd.c_str()), static_cast<DWORD>(cmd.size() + 1));
        RegCloseKey(hCmd);
        std::cout << "[HireVision Installer] Registered hirevision:// Windows URI handler." << std::endl;
        return 0;
    }
    return 1;
#else
    (void)exePath;
    std::cout << "[HireVision Installer] Protocol registration is handled by Info.plist (macOS) or xdg-mime (Linux)." << std::endl;
    return 0;
#endif
}

} // namespace

int main(int argc, char* argv[]) {
    using namespace hirevision;

    if (argc >= 2 && std::string(argv[1]) == "--install-protocol") {
        return registerProtocolHandler(argv[0]);
    }

    LockdownConfig config;
    const char* envBaseUrl = std::getenv("HIREVISION_APP_URL");
    const char* envSecret = std::getenv("DESKTOP_APP_SECRET");

    config.webAppBaseUrl = envBaseUrl ? envBaseUrl : "http://localhost:3000";
    config.handshakeSecret = envSecret ? envSecret : "hirevision-desktop-lockdown-hmac-secret-2026";

    if (argc >= 2) {
        std::string arg1 = argv[1];
        if (!parseProtocolUri(arg1, config.interviewCode, config.accessToken)) {
            config.interviewCode = arg1;
            if (argc >= 3) {
                config.accessToken = argv[2];
            }
        }
    }

    // 1. Audit running processes for unauthorized screen capture / remote access tools
    ProcessAuditResult audit = LockdownManager::auditRunningProcesses();
    if (!audit.clean) {
        std::cerr << "[HireVision Lockdown] Unauthorized applications detected:\n";
        for (const auto& proc : audit.blockedProcesses) {
            std::cerr << "  - " << proc << "\n";
        }
        if (!config.interviewCode.empty()) {
            ApiClient::reportViolation(
                config,
                "DEVICE_DETECTED",
                "Blocked screen-capture or remote-control software running on candidate machine."
            );
        }
        return 2;
    }

    // 2. Clear system clipboard & engage OS-level kiosk lockdown hooks
    LockdownManager::clearSystemClipboard();
    if (!LockdownManager::enableKioskLockdown()) {
        std::cerr << "[HireVision Lockdown] Failed to engage OS kiosk lockdown.\n";
        return 3;
    }

    // 3. Perform HMAC desktop handshake with Next.js backend if interview code provided
    if (!config.interviewCode.empty()) {
        ApiClient::verifyDesktopHandshake(config);
    }

    // 4. Launch directly into authenticated Candidate Login Page inside the locked desktop WebView
    // Candidate enters email & password -> backend JWT verified -> scheduled countdown / interview starts.
    std::ostringstream url;
    url << config.webAppBaseUrl << "/interview/login?client=desktop&platform=" << LockdownManager::platformName();
    if (!config.interviewCode.empty()) {
        url << "&code=" << config.interviewCode;
        if (!config.accessToken.empty()) {
            url << "&token=" << config.accessToken;
        }
    }

    // 5. Launch fullscreen kiosk WebView
    int exitCode = LockdownManager::launchLockedWebView(url.str());

    // 6. Clean up OS lockdown hooks on exit
    LockdownManager::disableKioskLockdown();
    return exitCode;
}
