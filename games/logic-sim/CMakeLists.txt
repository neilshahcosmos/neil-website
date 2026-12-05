# --------------------------------------------------
# CMakeLists.txt for logic-sim
# --------------------------------------------------

cmake_minimum_required(VERSION 3.30)
project(logic_sim)
set(CMAKE_C_STANDARD 99)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON) # VS Code's C extension can now find raylib.h

if(COMMAND cmake_policy)
    cmake_policy(SET CMP0003 NEW)
endif()


# -------------------------------------------------- 
# raylib: downloaded and built automatically for the first time
# --------------------------------------------------

include(FetchContent)
set(BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
FetchContent_Declare(
    raylib
    URL https://github.com/raysan5/raylib/archive/refs/tags/6.0.tar.gz
    DOWNLOAD_EXTRACT_TIMESTAMP OFF
)
FetchContent_MakeAvailable(raylib)

# -------------------------------------------------- 
# my program!
# --------------------------------------------------

add_executable(logic_sim src/main.c)
target_link_libraries(logic_sim raylib)

if (MSVC)
    target_compile_options(logic_sim PRIVATE /W4)
else()
    target_compile_options(logic_sim PRIVATE -Wall -Wextra)
endif()

# -------------------------------------------------- 
# web build
# --------------------------------------------------

if (EMSCRIPTEN)
    set_target_properties(logic_sim PROPERTIES OUTPUT_NAME "index" SUFFIX ".html")
    target_link_options(logic_sim PRIVATE 
        "--shell-file=${CMAKE_SOURCE_DIR}/web/shell.html"
        -sALLOW_MEMORY_GROWTH=1
        -sFORCE_FILESYSTEM=1
    )
    set_property(TARGET logic_sim APPEND PROPERTY LINK_DEPENDS "${CMAKE_SOURCE_DIR}/web/shell.html")
endif()
