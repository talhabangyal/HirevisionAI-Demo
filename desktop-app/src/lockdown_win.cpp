#ifdef HV_PLATFORM_WINDOWS

#include "lockdown.h"

#include <windows.h>
#include <tlhelp32.h>
#include <algorithm>
#include <iostream>

namespace {

HHOOK g_keyboardHook = nullptr;

const std::vector<std::wstring> kBlockedApps = {
    L"obs64.exe",
    L"obs32.exe",
    L"anydesk.exe",
    L"teamviewer.exe",
    L"discord.exe",
    L"snippingtool.exe",
    L"screenclippinghost.exe",
    L"zoom.exe",
};

LRESULT CALLBACK LowLevelKeyboardProc(int nCode, WPARAM wParam, LPARAM lParam) {
    if (nCode == HC_ACTION) {
        const auto* kb = reinterpret_cast<KBDLLHOOKSTRUCT*>(lParam);
        const bool altDown = (kb->flags & LLKHF_ALTDOWN) != 0;
        const bool ctrlDown = (GetAsyncKeyState(VK_CONTROL) & 0x8000) != 0;

        // Block Windows key, Alt+Tab, Alt+F4, Alt+Esc, Ctrl+Esc, PrintScreen, Ctrl+C/V/X
        if (kb->vkCode == VK_LWIN || kb->vkCode == VK_RWIN || kb->vkCode == VK_SNAPSHOT) {
            return 1;
        }
        if (altDown && (kb->vkCode == VK_TAB || kb->vkCode == VK_F4 || kb->vkCode == VK_ESCAPE)) {
            return 1;
        }
        if (ctrlDown && (kb->vkCode == VK_ESCAPE || kb->vkCode == 'C' || kb->vkCode == 'V' || kb->vkCode == 'X')) {
            return 1;
        }
    }
    return CallNextHookEx(g_keyboardHook, nCode, wParam, lParam);
}

} // namespace

namespace hirevision {

bool LockdownManager::enableKioskLockdown() {
    g_keyboardHook = SetWindowsHookExW(WH_KEYBOARD_LL, LowLevelKeyboardProc, GetModuleHandleW(nullptr), 0);
    return g_keyboardHook != nullptr;
}

void LockdownManager::disableKioskLockdown() {
    if (g_keyboardHook) {
        UnhookWindowsHookEx(g_keyboardHook);
        g_keyboardHook = nullptr;
    }
}

void LockdownManager::clearSystemClipboard() {
    if (OpenClipboard(nullptr)) {
        EmptyClipboard();
        CloseClipboard();
    }
}

ProcessAuditResult LockdownManager::auditRunningProcesses() {
    ProcessAuditResult result;
    HANDLE snapshot = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
    if (snapshot == INVALID_HANDLE_VALUE) return result;

    PROCESSENTRY32W entry{};
    entry.dwSize = sizeof(entry);

    if (Process32FirstW(snapshot, &entry)) {
        do {
            std::wstring exeName(entry.szExeFile);
            std::transform(exeName.begin(), exeName.end(), exeName.begin(), ::towlower);
            for (const auto& blocked : kBlockedApps) {
                if (exeName == blocked) {
                    result.clean = false;
                    result.blockedProcesses.emplace_back(exeName.begin(), exeName.end());
                }
            }
        } while (Process32NextW(snapshot, &entry));
    }

    CloseHandle(snapshot);
    return result;
}

std::string LockdownManager::platformName() {
    return "windows";
}

int LockdownManager::launchLockedWebView(const std::string& targetUrl) {
    // Creates borderless topmost fullscreen window hosting WebView2 pointing to targetUrl.
    std::cout << "[HireVision Windows Lockdown] Launching Fullscreen Kiosk -> " << targetUrl << std::endl;

    WNDCLASSW wc{};
    wc.lpfnWndProc = DefWindowProcW;
    wc.hInstance = GetModuleHandleW(nullptr);
    wc.lpszClassName = L"HireVisionLockdownKioskWindow";
    RegisterClassW(&wc);

    int screenW = GetSystemMetrics(SM_CXSCREEN);
    int screenH = GetSystemMetrics(SM_CYSCREEN);

    HWND hwnd = CreateWindowExW(
        WS_EX_TOPMOST,
        wc.lpszClassName,
        L"HireVision AI — Locked Interview Environment",
        WS_POPUP | WS_VISIBLE,
        0, 0, screenW, screenH,
        nullptr, nullptr, wc.hInstance, nullptr
    );

    if (!hwnd) return 1;

    // Attach Microsoft WebView2 ICoreWebView2Controller here in release builds and Navigate(targetUrl).
    MSG msg{};
    while (GetMessageW(&msg, nullptr, 0, 0)) {
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }
    return 0;
}

} // namespace hirevision

#endif
