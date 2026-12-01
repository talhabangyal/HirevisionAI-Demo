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

        [window setContentView:webView];
        [window makeKeyAndOrderFront:nil];
        [NSApp activateIgnoringOtherApps:YES];
        [NSApp run];
    }
    return 0;
}

} // namespace hirevision

#endif
