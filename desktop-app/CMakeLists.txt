cmake_minimum_required(VERSION 3.18)
project(HireVisionLockdown VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

set(COMMON_SOURCES
    src/main.cpp
    src/api_client.cpp
)

if(WIN32)
    message(STATUS "Configuring installable HireVision Lockdown Client for Windows (Win32 + WebView2)")
    add_executable(HireVisionLockdown WIN32
        ${COMMON_SOURCES}
        src/lockdown_win.cpp
        packaging/windows/app.rc
    )
    target_compile_definitions(HireVisionLockdown PRIVATE HV_PLATFORM_WINDOWS UNICODE _UNICODE)
    target_link_libraries(HireVisionLockdown PRIVATE user32 gdi32 winhttp bcrypt advapi32 shell32)

    install(TARGETS HireVisionLockdown RUNTIME DESTINATION bin)

    # CPack NSIS Windows Installer (.exe) with hirevision:// URI handler registration
    set(CPACK_GENERATOR "NSIS")
    set(CPACK_NSIS_DISPLAY_NAME "HireVision AI Lockdown Client")
    set(CPACK_NSIS_PACKAGE_NAME "HireVision AI Lockdown")
    set(CPACK_NSIS_CREATE_ICONS_EXTRA
        "CreateShortCut '$SMPROGRAMS\\\\$STARTMENU_FOLDER\\\\HireVision Lockdown.lnk' '$INSTDIR\\\\bin\\\\HireVisionLockdown.exe'\n"
        "CreateShortCut '$DESKTOP\\\\HireVision Lockdown.lnk' '$INSTDIR\\\\bin\\\\HireVisionLockdown.exe'"
    )
    set(CPACK_NSIS_EXTRA_INSTALL_COMMANDS
        "ExecWait '\"$INSTDIR\\\\bin\\\\HireVisionLockdown.exe\" --install-protocol'"
    )

elseif(APPLE)
    message(STATUS "Configuring installable Universal (ARM64 + Intel x86_64) HireVision Lockdown Client for macOS")
    set(CMAKE_OSX_ARCHITECTURES "arm64;x86_64" CACHE STRING "Build Universal Binary for Apple Silicon & Intel" FORCE)
    enable_language(OBJCXX)
    add_executable(HireVisionLockdown MACOSX_BUNDLE
        ${COMMON_SOURCES}
        src/lockdown_mac.mm
    )
    target_compile_definitions(HireVisionLockdown PRIVATE HV_PLATFORM_MACOS)
    find_library(COCOA_LIB Cocoa REQUIRED)
    find_library(WEBKIT_LIB WebKit REQUIRED)
    find_library(SECURITY_LIB Security REQUIRED)
    target_link_libraries(HireVisionLockdown PRIVATE ${COCOA_LIB} ${WEBKIT_LIB} ${SECURITY_LIB})
    set_target_properties(HireVisionLockdown PROPERTIES
        MACOSX_BUNDLE_BUNDLE_NAME "HireVision Lockdown"
        MACOSX_BUNDLE_GUI_IDENTIFIER "ai.hirevision.lockdown"
        MACOSX_BUNDLE_SHORT_VERSION_STRING "${PROJECT_VERSION}"
        MACOSX_BUNDLE_INFO_PLIST "${CMAKE_CURRENT_SOURCE_DIR}/packaging/macos/Info.plist.in"
    )

    install(TARGETS HireVisionLockdown BUNDLE DESTINATION .)

    # CPack DragNDrop macOS Installer (.dmg)
    set(CPACK_GENERATOR "DragNDrop")
    set(CPACK_DMG_VOLUME_NAME "HireVision Lockdown")

elseif(UNIX)
    message(STATUS "Configuring installable HireVision Lockdown Client for Linux (GTK3 + WebKitGTK)")
    find_package(PkgConfig REQUIRED)
    pkg_check_modules(GTK3 REQUIRED gtk+-3.0)
    pkg_check_modules(WEBKIT2 REQUIRED webkit2gtk-4.1)
    pkg_check_modules(OPENSSL REQUIRED openssl)
    pkg_check_modules(CURL REQUIRED libcurl)

    add_executable(HireVisionLockdown
        ${COMMON_SOURCES}
        src/lockdown_linux.cpp
    )
    target_compile_definitions(HireVisionLockdown PRIVATE HV_PLATFORM_LINUX)
    target_include_directories(HireVisionLockdown PRIVATE
        ${GTK3_INCLUDE_DIRS}
        ${WEBKIT2_INCLUDE_DIRS}
        ${OPENSSL_INCLUDE_DIRS}
        ${CURL_INCLUDE_DIRS}
    )
    target_link_libraries(HireVisionLockdown PRIVATE
        ${GTK3_LIBRARIES}
        ${WEBKIT2_LIBRARIES}
        ${OPENSSL_LIBRARIES}
        ${CURL_LIBRARIES}
    )

    install(TARGETS HireVisionLockdown RUNTIME DESTINATION bin)
    install(FILES packaging/linux/hirevision-lockdown.desktop
            DESTINATION share/applications)
    install(FILES assets/hirevision.png
            DESTINATION share/icons/hicolor/256x256/apps
            RENAME hirevision-lockdown.png)

    # CPack Debian Installer (.deb)
    set(CPACK_GENERATOR "DEB")
    set(CPACK_DEBIAN_PACKAGE_MAINTAINER "HireVision AI <support@hirevision.ai>")
    set(CPACK_DEBIAN_PACKAGE_DEPENDS "libgtk-3-0, libwebkit2gtk-4.1-0, libcurl4, libssl3")
endif()

target_include_directories(HireVisionLockdown PRIVATE include)

set(CPACK_PACKAGE_NAME "HireVision-Lockdown")
set(CPACK_PACKAGE_VENDOR "HireVision AI Inc.")
set(CPACK_PACKAGE_VERSION "${PROJECT_VERSION}")
set(CPACK_PACKAGE_DESCRIPTION_SUMMARY "HireVision AI Proctored Interview Lockdown Desktop Client")
include(CPack)
