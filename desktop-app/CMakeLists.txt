cmake_minimum_required(VERSION 3.18)
project(HireVisionLockdown VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# Shared cross-platform sources
set(COMMON_SOURCES
    src/main.cpp
    src/api_client.cpp
)

if(WIN32)
    message(STATUS "Configuring HireVision Lockdown Client for Windows (Win32 + WebView2)")
    add_executable(HireVisionLockdown WIN32
        ${COMMON_SOURCES}
        src/lockdown_win.cpp
    )
    target_compile_definitions(HireVisionLockdown PRIVATE HV_PLATFORM_WINDOWS UNICODE _UNICODE)
    target_link_libraries(HireVisionLockdown PRIVATE user32 winhttp bcrypt advapi32 shell32)

elseif(APPLE)
    message(STATUS "Configuring HireVision Lockdown Client for macOS (Cocoa + WKWebView)")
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
    )

elseif(UNIX)
    message(STATUS "Configuring HireVision Lockdown Client for Linux (GTK3 + WebKitGTK)")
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
endif()

target_include_directories(HireVisionLockdown PRIVATE include)
