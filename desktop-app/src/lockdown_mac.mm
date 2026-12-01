#ifdef HV_PLATFORM_MACOS

#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
#include "lockdown.h"

namespace hirevision {

bool LockdownManager::enableKioskLockdown() {
    @autoreleasepool {
        [NSApplication sharedApplication];
        NSApplicationPresentationOptions options =
            NSApplicationPresentationHideDock |
            NSApplicationPresentationHideMenuBar |
            NSApplicationPresentationDisableAppleMenu |
            NSApplicationPresentationDisableProcessSwitching |
            NSApplicationPresentationDisableForceQuit |
            NSApplicationPresentationDisableSessionTermination |
            NSApplicationPresentationDisableHideApplication;
        [NSApp setPresentationOptions:options];
    }
    return true;
}

void LockdownManager::disableKioskLockdown() {
    @autoreleasepool {
        [NSApp setPresentationOptions:NSApplicationPresentationDefault];
    }
}

void LockdownManager::clearSystemClipboard() {
    @autoreleasepool {
        [[NSPasteboard generalPasteboard] clearContents];
    }
}

ProcessAuditResult LockdownManager::auditRunningProcesses() {
    ProcessAuditResult result;
    @autoreleasepool {
        NSArray<NSString*>* blocked = @[
            @"obs", @"anydesk", @"teamviewer", @"discord", @"quicktime player"
        ];
        for (NSRunningApplication* app in [[NSWorkspace sharedWorkspace] runningApplications]) {
            NSString* name = [[app localizedName] lowercaseString];
            if (name && [blocked containsObject:name]) {
                result.clean = false;
                result.blockedProcesses.emplace_back([name UTF8String]);
            }
        }
    }
    return result;
}

std::string LockdownManager::platformName() {
    return "macos";
}

int LockdownManager::launchLockedWebView(const std::string& targetUrl) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];

        NSRect frame = [[NSScreen mainScreen] frame];
        NSWindow* window = [[NSWindow alloc]
            initWithContentRect:frame
                      styleMask:NSWindowStyleMaskBorderless
                        backing:NSBackingStoreBuffered
                          defer:NO];
        [window setLevel:NSScreenSaverWindowLevel];
        [window setTitle:@"HireVision AI — Locked Interview Environment"];

        WKWebViewConfiguration* config = [[WKWebViewConfiguration alloc] init];
        WKWebView* webView = [[WKWebView alloc] initWithFrame:frame configuration:config];
        NSURL* url = [NSURL URLWithString:[NSString stringWithUTF8String:targetUrl.c_str()]];
        [webView loadRequest:[NSURLRequest requestWithURL:url]];

        // Strict keyboard allowlist: ONLY A-Z, 0-9, Enter, Spacebar, Shift, and Caps Lock
        [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskKeyDown
                                              handler:^NSEvent*(NSEvent* event) {
            NSEventModifierFlags mods = event.modifierFlags & (
                NSEventModifierFlagCommand |
                NSEventModifierFlagControl |
                NSEventModifierFlagOption
            );
            if (mods != 0) {
                return nil;
            }
            unsigned short kc = event.keyCode;
            // Return (36), Numpad Enter (76), Space (49), CapsLock (57), LShift (56), RShift (60)
            if (kc == 36 || kc == 76 || kc == 49 || kc == 57 || kc == 56 || kc == 60) {
                return event;
            }
            NSString* chars = event.charactersIgnoringModifiers;
            if (chars.length == 1) {
                unichar ch = [chars characterAtIndex:0];
                BOOL isAlpha = (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z');
                BOOL isDigit = (ch >= '0' && ch <= '9');
                if (isAlpha || isDigit) {
                    return event;
                }
            }
            return nil;
        }];

        [window setContentView:webView];
        [window makeKeyAndOrderFront:nil];
        [NSApp activateIgnoringOtherApps:YES];
        [NSApp run];
    }
    return 0;
}

} // namespace hirevision

#endif
