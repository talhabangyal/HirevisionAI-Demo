#include "lockdown.h"

#include <chrono>
#include <cstdlib>
#include <iostream>
#include <sstream>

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

} // namespace

int main(int argc, char* argv[]) {
    using namespace hirevision;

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

    // 4. Construct target interview URL on the HireVision web application
    std::ostringstream url;
    url << config.webAppBaseUrl << "/interview";
    if (!config.interviewCode.empty()) {
        url << "/" << config.interviewCode << "?client=desktop&platform=" << LockdownManager::platformName();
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
