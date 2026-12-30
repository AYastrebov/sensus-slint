/* SPDX-License-Identifier: MIT */
#pragma once
#include <ihu/ihu.h>
#include "log.h"
enum { SCREEN_W = 768, SCREEN_H = 1024 };
#ifdef __cplusplus
extern "C" {
#endif
/* screen.c */
int screen_load(void);
void screen_place(int x, int y, int w, int h);
int screen_refresh(void);
void screen_draw(void);
/* host.cpp, for the crate `sensus`; from any thread */
const wchar_t *tile_base(void);              /* "\HDD3\Qt\0x000000B5\": the app's files are in data\ in it, which updates keep */
void host_log(const wchar_t *line);
void host_fail(void);                        /* the logs to the sticks, and the end */
int host_thread(DWORD (*work)(void *), void *arg);
/* the app, src/lib.rs */
void app_start(void);
void app_place(int x, int y, unsigned w, unsigned h, int full, int banner);
void app_touch(int kind, int x, int y);
void app_tick(void);        /* while the app is on the screen */
void app_poll(void);        /* always */
void app_hidden(void);      /* it has left the screen */
void app_short(int percent); /* the unit runs short of memory */
void app_end(int shown);    /* the last call: the unit closes the app */
int app_draw(unsigned short *pixels, unsigned stride, unsigned lines, int *from, int *to);
#ifdef __cplusplus
}
#endif
