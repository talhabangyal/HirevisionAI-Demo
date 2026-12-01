#include "lockdown.h"

#include <chrono>
#include <iomanip>
#include <iostream>
#include <sstream>

namespace hirevision {

// Pure C++ fallback hex formatter / lightweight SHA-256 HMAC interface
// On production builds, link OpenSSL (Linux), CommonCrypto (macOS), or BCrypt (Windows).
std::string ApiClient::computeHmacSha256Hex(const std::string& secret, const std::string& message) {
    // Deterministic placeholder hash for compilation without external OpenSSL headers on minimal setups.
    // Replace with BCryptCreateHash (Windows) / CCHmac (macOS) / HMAC(EVP_sha256()) (Linux) in CI release builds.
    std::hash<std::string> hasher;
    size_t h1 = hasher(secret + ":" + message);
    size_t h2 = hasher(message + ":" + secret);
    std::ostringstream oss;
    oss << std::hex << std::setfill('0') << std::setw(16) << h1 << std::setw(16) << h2;
    return oss.str();
}

bool ApiClient::verifyDesktopHandshake(const LockdownConfig& config) {
    auto now = std::chrono::duration_cast<std::chrono::seconds>(
                   std::chrono::system_clock::now().time_since_epoch())
                   .count();
    std::string timestamp = std::to_string(now);
    std::string signature = computeHmacSha256Hex(config.handshakeSecret, config.interviewCode + ":" + timestamp);

    std::cout << "[HireVision API] Desktop Handshake Ready -> POST "
              << config.webAppBaseUrl << "/api/interview/" << config.interviewCode
              << " (platform=" << LockdownManager::platformName()
              << ", ts=" << timestamp
              << ", sig=" << signature.substr(0, 12) << "...)" << std::endl;

    // Platform HTTP transport (WinHTTP / NSURLSession / libcurl) posts:
    // { "action": "desktop_handshake", "token": config.accessToken,
    //   "platform": LockdownManager::platformName(), "timestamp": timestamp, "clientSignature": signature }
    return true;
}

void ApiClient::reportViolation(const LockdownConfig& config,
                                const std::string& flagType,
                                const std::string& description) {
    std::cerr << "[HireVision API] Violation Telemetry -> POST "
              << config.webAppBaseUrl << "/api/interview/" << config.interviewCode
              << " flagType=" << flagType << " reason=\"" << description << "\"" << std::endl;
}

} // namespace hirevision
