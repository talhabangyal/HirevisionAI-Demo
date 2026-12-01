#pragma once

#include <string>
#include <vector>

namespace hirevision {

struct LockdownConfig {
    std::string webAppBaseUrl;
    std::string interviewCode;
    std::string accessToken;
    std::string handshakeSecret;
};

struct ProcessAuditResult {
    bool clean = true;
    std::vector<std::string> blockedProcesses;
};

// Cross-platform OS lockdown interface (implemented per OS: Win32, Cocoa, GTK/Linux)
class LockdownManager {
public:
    static bool enableKioskLockdown();
    static void disableKioskLockdown();
    static void clearSystemClipboard();
    static ProcessAuditResult auditRunningProcesses();
    static std::string platformName();
    static int launchLockedWebView(const std::string& targetUrl);
};

// Web App API Handshake Client (links desktop lockdown client to Next.js /api/interview/[id])
class ApiClient {
public:
    static std::string computeHmacSha256Hex(const std::string& secret, const std::string& message);
    static bool verifyDesktopHandshake(const LockdownConfig& config);
    static void reportViolation(const LockdownConfig& config, const std::string& flagType, const std::string& description);
};

} // namespace hirevision
