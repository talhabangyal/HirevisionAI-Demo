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
HANDLE g_kioskProcess = nullptr;
HWND g_powerBtnWnd = nullptr;
bool g_powerHover = false;
bool g_powerTracking = false;

LRESULT CALLBACK PowerButtonWndProc(HWND hwnd, UINT msg, WPARAM wParam, LPARAM lParam) {
    switch (msg) {
    case WM_PAINT: {
        PAINTSTRUCT ps{};
        HDC hdc = BeginPaint(hwnd, &ps);
        RECT rc{};
        GetClientRect(hwnd, &rc);

        COLORREF bgColor = g_powerHover ? RGB(220, 38, 38) : RGB(15, 23, 42);
        HBRUSH bgBrush = CreateSolidBrush(bgColor);
        HPEN borderPen = CreatePen(PS_SOLID, 2, g_powerHover ? RGB(248, 113, 113) : RGB(51, 65, 85));
        HGDIOBJ oldBrush = SelectObject(hdc, bgBrush);
        HGDIOBJ oldPen = SelectObject(hdc, borderPen);
        Ellipse(hdc, 1, 1, rc.right - 1, rc.bottom - 1);
        SelectObject(hdc, oldBrush);
        SelectObject(hdc, oldPen);
        DeleteObject(bgBrush);
        DeleteObject(borderPen);

        // Draw crisp white Power symbol (arc + top vertical stem)
        HPEN iconPen = CreatePen(PS_SOLID, 3, RGB(255, 255, 255));
        HGDIOBJ prevPen = SelectObject(hdc, iconPen);
        int cx = (rc.right - rc.left) / 2;
        int cy = (rc.bottom - rc.top) / 2 + 1;
        int rad = 11;
        // Arc from top-right (~60 deg) counter-clockwise to top-left (~120 deg)
        Arc(hdc, cx - rad, cy - rad, cx + rad, cy + rad, cx - 5, cy - 10, cx + 5, cy - 10);
        // Vertical stem at top center
        MoveToEx(hdc, cx, cy - 13, nullptr);
        LineTo(hdc, cx, cy - 2);
        SelectObject(hdc, prevPen);
        DeleteObject(iconPen);

        EndPaint(hwnd, &ps);
        return 0;
    }
    case WM_SETCURSOR:
        SetCursor(LoadCursorW(nullptr, IDC_HAND));
        return TRUE;
    case WM_MOUSEMOVE:
        if (!g_powerHover) {
            g_powerHover = true;
            InvalidateRect(hwnd, nullptr, FALSE);
        }
        if (!g_powerTracking) {
            TRACKMOUSEEVENT tme{};
            tme.cbSize = sizeof(tme);
            tme.dwFlags = TME_LEAVE;
            tme.hwndTrack = hwnd;
            TrackMouseEvent(&tme);
            g_powerTracking = true;
        }
        return 0;
    case WM_MOUSELEAVE:
        g_powerHover = false;
        g_powerTracking = false;
        InvalidateRect(hwnd, nullptr, FALSE);
        return 0;
    case WM_LBUTTONUP: {
        int res = MessageBoxW(
            hwnd,
            L"Close HireVision AI Lockdown Desktop App?\n\nDeveloped by HireVision AI",
            L"Exit HireVision Lockdown",
            MB_YESNO | MB_ICONQUESTION | MB_TOPMOST
        );
        if (res == IDYES) {
            if (g_kioskProcess) {
                TerminateProcess(g_kioskProcess, 0);
            }
            PostQuitMessage(0);
        }
        return 0;
    }
    default:
        return DefWindowProcW(hwnd, msg, wParam, lParam);
    }
}

HWND createBottomRightPowerButton() {
    const wchar_t* kClassName = L"HireVisionPowerExitBtn";
    WNDCLASSEXW wc{};
    wc.cbSize = sizeof(wc);
    wc.lpfnWndProc = PowerButtonWndProc;
    wc.hInstance = GetModuleHandleW(nullptr);
    wc.lpszClassName = kClassName;
    wc.hCursor = LoadCursorW(nullptr, IDC_HAND);
    RegisterClassExW(&wc);

    const int btnSize = 54;
    const int margin = 22;
    const int screenW = GetSystemMetrics(SM_CXSCREEN);
    const int screenH = GetSystemMetrics(SM_CYSCREEN);

    HWND hwnd = CreateWindowExW(
        WS_EX_TOPMOST | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE,
        kClassName,
        L"Exit HireVision Lockdown",
        WS_POPUP | WS_VISIBLE,
        screenW - btnSize - margin,
        screenH - btnSize - margin,
        btnSize,
        btnSize,
        nullptr,
        nullptr,
        GetModuleHandleW(nullptr),
        nullptr
    );

    if (hwnd) {
        HRGN rgn = CreateEllipticRgn(0, 0, btnSize + 1, btnSize + 1);
        SetWindowRgn(hwnd, rgn, TRUE);
        SetWindowPos(hwnd, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_SHOWWINDOW | SWP_NOACTIVATE);
    }
    return hwnd;
}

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

    g_kioskProcess = pi.hProcess;
    g_powerBtnWnd = createBottomRightPowerButton();

    // Pump Windows messages so WH_KEYBOARD_LL hook and bottom-right Power button remain responsive
    MSG msg{};
    bool exitRequested = false;
    while (!exitRequested && WaitForSingleObject(pi.hProcess, 40) == WAIT_TIMEOUT) {
        if (g_powerBtnWnd) {
            SetWindowPos(g_powerBtnWnd, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE);
        }
        while (PeekMessageW(&msg, nullptr, 0, 0, PM_REMOVE)) {
            if (msg.message == WM_QUIT) {
                exitRequested = true;
                break;
            }
            TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
    }

    if (g_powerBtnWnd) {
        DestroyWindow(g_powerBtnWnd);
        g_powerBtnWnd = nullptr;
    }
    g_kioskProcess = nullptr;
    CloseHandle(pi.hProcess);
    CloseHandle(pi.hThread);
    return 0;
}

} // namespace hirevision

#endif
