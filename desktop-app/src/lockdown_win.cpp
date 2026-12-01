#ifdef HV_PLATFORM_WINDOWS

#include "lockdown.h"

#include <windows.h>
#include <shellapi.h>
#include <tlhelp32.h>
#include <algorithm>
#include <iostream>
#include <string>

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
};

bool IsAllowedInterviewVirtualKey(DWORD vkCode, bool altDown, bool ctrlDown) {
    const bool winDown =
        (GetAsyncKeyState(VK_LWIN) & 0x8000) != 0 ||
        (GetAsyncKeyState(VK_RWIN) & 0x8000) != 0;

    if (altDown || ctrlDown || winDown) {
        return false;
    }

    // Alphabet keys A-Z
    if (vkCode >= 'A' && vkCode <= 'Z') return true;
    // Numeric keys 0-9 (top row & numpad)
    if (vkCode >= '0' && vkCode <= '9') return true;
    if (vkCode >= VK_NUMPAD0 && vkCode <= VK_NUMPAD9) return true;
    // Enter, Spacebar, Shift, Caps Lock
    if (vkCode == VK_RETURN || vkCode == VK_SPACE) return true;
    if (vkCode == VK_SHIFT || vkCode == VK_LSHIFT || vkCode == VK_RSHIFT) return true;
    if (vkCode == VK_CAPITAL) return true;

    return false;
}

LRESULT CALLBACK LowLevelKeyboardProc(int nCode, WPARAM wParam, LPARAM lParam) {
    if (nCode == HC_ACTION) {
        const auto* kb = reinterpret_cast<KBDLLHOOKSTRUCT*>(lParam);
        const bool altDown = (kb->flags & LLKHF_ALTDOWN) != 0;
        const bool ctrlDown = (GetAsyncKeyState(VK_CONTROL) & 0x8000) != 0;

        if (!IsAllowedInterviewVirtualKey(kb->vkCode, altDown, ctrlDown)) {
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
    // Launch Microsoft Edge in strict fullscreen kiosk mode while our WH_KEYBOARD_LL hook remains active
    std::string edgeCmd =
        "\"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe\" --kiosk \"" +
        targetUrl + "\" --edge-kiosk-type=fullscreen --no-first-run";

    STARTUPINFOA si{};
    si.cb = sizeof(si);
    PROCESS_INFORMATION pi{};

    std::vector<char> mutableCmd(edgeCmd.begin(), edgeCmd.end());
    mutableCmd.push_back('\0');

    BOOL started = CreateProcessA(
        nullptr,
        mutableCmd.data(),
        nullptr,
        nullptr,
        FALSE,
        0,
        nullptr,
        nullptr,
        &si,
        &pi
    );

    if (!started) {
        // Fallback to default browser handler if Edge is not in default x86 path
        ShellExecuteA(nullptr, "open", targetUrl.c_str(), nullptr, nullptr, SW_SHOWMAXIMIZED);
        return 0;
    }

    // Pump Windows messages so WH_KEYBOARD_LL hook remains responsive until kiosk browser exits
    MSG msg{};
    while (WaitForSingleObject(pi.hProcess, 50) == WAIT_TIMEOUT) {
        while (PeekMessageW(&msg, nullptr, 0, 0, PM_REMOVE)) {
            TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
    }

    CloseHandle(pi.hProcess);
    CloseHandle(pi.hThread);
    return 0;
}

} // namespace hirevision

#endif
