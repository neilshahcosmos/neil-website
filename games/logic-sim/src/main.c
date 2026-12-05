// logic-sim: a tiny digital logic simulator, inspired by Sebastian Lague's
// Digital Logic Sim. This is the SKELETON: it opens a window, lets you place
// and drag NAND gates, and runs both natively and in the browser.
//
// Controls (for now):
//   N           add a NAND gate at the mouse
//   drag        move a gate
//   Delete      remove the gate under the mouse

#include "raylib.h"
#include "raymath.h"

#if defined(__EMSCRIPTEN__)
#include <emscripten/emscripten.h>   // emscripten_set_main_loop
#endif

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

#define MAX_GATES 256

typedef struct Gate {
    Vector2 pos;      // top-left corner, in screen pixels (we add a camera later)
    bool    alive;    // false = this slot is free
} Gate;

static const Vector2 GATE_SIZE = { 90, 50 };

// All program state lives in globals, because the browser calls
// UpdateDrawFrame() once per frame and we can't keep locals between calls.
static Gate gates[MAX_GATES];
static int  dragging = -1;          // index of the gate being dragged, or -1
static Vector2 dragOffset;          // mouse position relative to the gate

// Colours: match these to the tokens in garden/src/styles/global.css.
static const Color BG     = { 6, 6, 15, 255 };       // --bg      #06060f
static const Color GATE   = { 196, 154, 245, 255 };  // --nebula  #c49af5
static const Color TEXT   = { 235, 233, 255, 255 };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

static Rectangle GateRect(const Gate *g)
{
    return (Rectangle){ g->pos.x, g->pos.y, GATE_SIZE.x, GATE_SIZE.y };
}

// Topmost gate under the mouse (last drawn = on top), or -1.
static int GateAt(Vector2 p)
{
    for (int i = MAX_GATES - 1; i >= 0; i--) {
        if (gates[i].alive && CheckCollisionPointRec(p, GateRect(&gates[i]))) return i;
    }
    return -1;
}

static void AddGate(Vector2 center)
{
    for (int i = 0; i < MAX_GATES; i++) {
        if (!gates[i].alive) {
            gates[i].alive = true;
            gates[i].pos = Vector2Subtract(center, Vector2Scale(GATE_SIZE, 0.5f));
            return;
        }
    }
}

// ---------------------------------------------------------------------------
// One frame: read input, update state, draw
// ---------------------------------------------------------------------------

static void UpdateDrawFrame(void)
{
    Vector2 mouse = GetMousePosition();

    // --- update ---
    if (IsKeyPressed(KEY_N)) AddGate(mouse);

    if (IsKeyPressed(KEY_DELETE) || IsKeyPressed(KEY_BACKSPACE)) {
        int i = GateAt(mouse);
        if (i >= 0) gates[i].alive = false;
    }

    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
        dragging = GateAt(mouse);
        if (dragging >= 0) dragOffset = Vector2Subtract(mouse, gates[dragging].pos);
    }
    if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) dragging = -1;
    if (dragging >= 0) gates[dragging].pos = Vector2Subtract(mouse, dragOffset);

    // --- draw ---
    BeginDrawing();
    ClearBackground(BG);

    for (int i = 0; i < MAX_GATES; i++) {
        if (!gates[i].alive) continue;
        Rectangle r = GateRect(&gates[i]);
        DrawRectangleRounded(r, 0.3f, 8, GATE);
        int w = MeasureText("NAND", 20);
        DrawText("NAND", (int)(r.x + (r.width - w) / 2), (int)(r.y + r.height / 2 - 10), 20, BG);   // dark text on the light gate
    }

    DrawText("N: add gate   drag: move   Delete: remove", 16, GetScreenHeight() - 30, 18, Fade(TEXT, 0.6f));
    EndDrawing();
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

int main(void)
{
    // Resizable: on the web, raylib then keeps the canvas the size of the page.
    SetConfigFlags(FLAG_WINDOW_RESIZABLE | FLAG_MSAA_4X_HINT);
    InitWindow(1280, 720, "logic-sim");

    AddGate((Vector2){ 640, 360 });   // start with one gate on screen

#if defined(__EMSCRIPTEN__)
    // The browser owns the loop: it calls UpdateDrawFrame once per display frame.
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
