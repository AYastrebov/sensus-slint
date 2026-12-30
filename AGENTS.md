# sensus-slint

Apps in Rust + Slint for Volvo Sensus head units (IHU): Windows CE 7 on ARM, Qt 5.1.0, 768x1024 portrait. Not Android. The packages for cars are in another repository,
[`sensus-apps`](https://github.com/AYastrebov/sensus-apps): **a push here reaches no car, a push to its `main` does.**

## Layout

- `apps/slint-showcase`: the showcase, and the home of what all Rust apps share. `src/` and `ui/` are Rust and Slint, `host/` is the C++ Qt host, `app.conf` feeds the manifest.
- `kit/`: [`sensus-kit`](https://github.com/AYastrebov/sensus-kit), a pinned submodule: the simulators, the tools, the SDK and the host files that every app shares. **`OpenIHU`, most of `sim/`, `tools/ihu-manifest.py`,
  `tools/ihu-a9-check.py`, `tools/ihu-cc.py`, and in the showcase `sensus` and `host/{log.c,log.h,crash.c,guard.h,start.c,rt64.c,qt51.h,qt.imports}` are links into it.** Never edit through a link: change the kit in its own repository
  (its `AGENTS.md` has its tests), then move the pin here (`git -C kit fetch && git -C kit checkout <commit> && git add kit`) and run the showcase's tests. `git clone --recursive`, or `git submodule update --init`.
- The crate `sensus` (`kit/rust`) is under every app here: memory, panic, log, clock, threads, records, files. `src/shell.rs` and `host/host.cpp` add only what is Slint's; `host.cpp` gives the crate `host_log`, `host_fail`, `host_thread` and `tile_base`. An app has it as the link `sensus`, inside its own folder: Cargo writes the whole path of a crate outside it into the program, which would then differ from computer to computer. An app elsewhere, such as in `lab/apps`, needs `kit` two folders above it.
- Stopwatch, Files and NES Player have repositories of their own since 2026-12-27 (`sensus-stopwatch`, `sensus-files`, `sensus-nes`), on the kit's one view program. Their versions up to then are at the tags here.
- `apps/slint-showcase/ui/kit` and `src/shell.rs`: the components and the Slint side that every Rust app here shares. After a change there, or to `KIT.md` or
  `sim/ihu_look.py`, run `skills/sensus-slint/scripts/kit-check.py`: every line must say PASS.
- `sim/ihu_look.py`: uses an app by the names on its screen, prints the screen as text and lists its mistakes. Look at each screen you change with it.
- `apps/slint-showcase/tests/run.py`: `USE` has scenes by name, `DRAWN` what only pixels tell, `TIMED` what must happen at a moment. A new scene must `expect` something: one that only taps proves nothing.
- `skills/sensus-slint`: an agent skill for making and changing Rust + Slint apps here. Read its `SKILL.md` for such work;
  `scripts/new-app.py` starts an app in `apps` and copies the host from `slint-showcase`, so after a change to that host, its
  Makefile or the skill, make a trial app, run its tests (13 PASS lines) and delete it.
- `sim/ihu-aa-sim.py`: another author's app, [Android Auto+](https://github.com/aaayd/SensusAndroidAutoPlus) (GPL-3.0), in a window: its real `core/` and `qml/` from a clone given with `--source`, with a make-believe
  phone or a real one. Its `src/` is imitated, not run. It reads the structures from the app's `core/aa.h` and refuses a version it does not know. `--test DIR` (about 20 s, also with `--map still`) must end in "all passed".
- `sim/ihu-aa-sim.py` is this repository's own file in `sim/`; the other simulators and their README are the kit's (`kit/sim/README.md`).
- `images/`: the pictures of the READMEs. After a change to a screen: `make shots` in the showcase, then copy `build/shots/*.png` here. The pictures of Stopwatch, Files and NES Player stay: READMEs at old tags show them.
- The website, https://ayastrebov.github.io/sensus-slint/, is the branch `gh-pages`: plain HTML, live on push. After a release or a report from a car, update its pictures and the table "What has run in a car".
- `third_party/bearssl`: BearSSL (MIT), for the showcase's Car page. Keep it unmodified.

## Build and test

Linux with clang, lld, llvm, make, rustup and uv; ImageMagick for icons. `rust-toolchain.toml` pins the nightly: newer ones may refuse the target's flags.

```sh
git submodule update --init         # once per clone: the kit
make -C OpenIHU/sdk libs            # once per clone
make -C apps/slint-showcase test    # builds, then scripted runs; must end in "100 of 100 passed", in about 4 min; needs internet; ONLY=gps for a part, SHARD=1/4 for a quarter
python3 tools/test.py               # after a change to tools, a Makefile, new-app.py or icons.py
sim/ihu_cover.py apps/slint-showcase    # which lines no test runs, about 7 min
make -C apps/slint-showcase run     # by hand in the simulator
make -C apps/slint-showcase dist    # package zip in dist/
```

`make usb` needs a packer that is not in this repository.

The simulator runs the real ARM program against stand-ins for Qt and the HMI. A pass says nothing about installing, starting from the
launcher, or speed on a unit. So far Showcase 0.1.0 has run in one car, with an IHU 3.2. Say "simulator only" of
any other version until somebody reports a run in a car, with the IHU version.

GitHub runs all of this for each push to `main` and each pull request (`.github/workflows/tests.yml`), in a Fedora 45 container, and prints the SHA-256 of the programs it built.
The `online` job uses real sites, which do not always answer: read its log before you call it a fault. A rare `access violation` in a second thread can be the emulator's: Unicorn 2.1.4 stopped
by its timer, as `CreateThread` in `sim/ihu-tile-sim.py` does every 4 ms, spoiled 10 of 1124 runs of BearSSL's SHA-512, and none of 1156 without the timer (PC, 2026-12-26). Run the test again before you look for a fault in the app. Failed jobs keep their logs and pictures as a download for a week.
A test must not depend on how fast the computer is: wait for what is on the screen or in the log, or take several pictures, and leave a run some seconds after the last thing it checks.

## Rules that keep a unit working

- Build for the Cortex-A9 of the IHU 3.0: it has no `sdiv`, `udiv` or `vfma`, and a program that uses them crashes there. The Makefile
  sets the flags, `tools/ihu-a9-check.py` looks through the finished program; the tests run on both an A9 and an A15.
- Everything is compiled through `tools/ihu-cc.py` (`CC`, `CXX`, `SAFE` in the Makefile; `kit/rust/rustflags.py` asks Rust for its assembly): four `nop`s after each call and at each function's start, because the
  unit's kernel may make Thumb code skip that many. The kit's `AGENTS.md` has the reason. The tests run with `--leftover`, where a program compiled without it shows nothing.
- No background service (`ServiceProcessName`): the unit starts it at every boot, so a crash in it can restart the unit endlessly, as reported of Homebrew up to 1.1.3 on the IHU 3.0
  and 3.1. `ihu-manifest.py` refuses one, and a second program in a package. Keep both checks.
- `host/guard.h` (the kit's) keeps an app that Homebrew starts with the car from failing at every boot. It runs before Qt and the HMI in `ihu_main`: put nothing in front of it. The test
  `loop` (`sim/ihu_loop.py`) must pass in every app, and so must `trouble` (`sim/ihu_trouble.py`): no memory, no disk, no picture.
- Logs follow the convention of aaayd's apps ([`docs/logging.md`](https://github.com/aaayd/SPAppstore/blob/main/docs/logging.md)): `\HDD3\homebrew\logs\<App>\view.log`, ten runs, the `====` line. `host/log.c` (the kit's)
  does it, written anew: do not copy their `applog.h`, its licence does not fit our MIT host. The test `logs` (`sim/ihu_logs.py`) must pass in every app. Other apps can read these files and send them on: nothing private in a log.
- `host/crash.c` (the kit's) writes `[crash]` lines when the program fails. `showcase.exe+1fe2` there is address `10000 + 1fe2` in `build/showcase.map` of the same source (the tag). A `[crash]` line need not be the end: the unit's own code may mend its errors.
- `PackageID` identifies an app: keep it for ever. `kit/ids.md` lists those in use, ours and other people's; `0xB5` is the Slint Showcase. A new app needs its own, from `0x50` to `0xFF`.
- `IHU` in `app.conf` lists only versions with evidence. Now 3.2: other apps that start the same way run there.
- Icons need a margin (62 of 84 pixels, 60 of 80, 126 of 176), or they cover the name in the car's menu. The top 179 pixels of the open
  tile get no touches: the app draws its logo and title there.
- Car data: the showcase has the position, the driving state, the unit's night setting and its language. Add others (car signals) only once a car has shown that the call works. Going online and the position: only when the user presses a button. A call of the unit that an app makes by itself after a start needs a mark on the disk during it, every time, as in `src/car.rs`: if it ends the app, the next start must leave it out. Never log a position, since testers pass their logs on. Say in the app's `README.md` which
  hosts an app talks to and what it does to the firewall.
- Imports must exist on the unit. `ihu-check.py` runs in the build and refuses compiler helpers and relocations the unit lacks; it only lists the other imports. **It cannot tell whether a name exists on a unit**, and the
  simulator forgives a wrong Qt signature: compare a new line in `host/qt.imports` or `GetProcAddressW` with a unit's export list.
- A program that fails a check is deleted by make. Keep `.DELETE_ON_ERROR:` and `ihu-a9-check.py` in every app's Makefile.
- `host/qt51.h` declares Qt 5.1.0 by hand. Check any addition against the 5.1.0 source: a wrong virtual order crashes only on the unit.

## Release

The source must match each published package (GPL), so a release is a tag here and a package there. Ask the maintainer before either.

1. Raise `Version` (a whole number; no update is offered without it) and `VersionName` in `app.conf`, and for the showcase `version` in `Cargo.toml`.
2. `make test`, then commit, then `make dist` from the clean commit.
3. Tag that commit `slint-showcase-<VersionName>` and push it with the tag. The kit's commit is part of it: push the kit first. Never move a tag that has a published package.
4. Go on in `sensus-apps`: its `AGENTS.md` has the steps. It has copies of a few pictures.

A new app also needs its ID in `kit/ids.md` and a row in `README.md`.

## Licences

The showcase is GPL-3.0-only, because it uses Slint under the GPL; its `host/` is MIT, so keep GPL code out of it. NES Player and QuickNES (in `sensus-nes`) are GPL-2.0, which does not go with GPL-3.0: nothing of them comes here. SensusDoom (GPL-2.0) and SPAppstore (noncommercial) may be
read for facts, but their code cannot be copied in. After changing dependencies, `licences.py` rewrites `THIRD-PARTY.md`.
