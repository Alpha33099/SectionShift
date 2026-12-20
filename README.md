# SectionShift

A local timetable repair tool for registration day. When a section fills up, keep all courses and switch as few sections as possible.

## Run offline

Download the repository ZIP, extract it, and open **index.html** with **solver.js** in the same directory. No build, external libraries, network requests or login. This is a planner, not a registration service.

## A two-minute experiment

1. Open the demo. Algorithms A is full, so Algorithms B takes the Tuesday slot of Databases A.
2. Tick Databases C as full too. Databases B conflicts with Networks A and forces a third switch.
3. Reopen Databases C. All four courses fit with just two switches. The first feasible plan in input order would make three. The solver checks all three feasible schedules.
4. Download the plan as text. To try your own timetable, expand **Edit course list**, paste the rows and apply. This clears closures.

One section per line, first section per course is your current choice. Repeat course names exactly. Group required meetings together, including lectures and labs. A single row for a course makes that section mandatory.

    Algorithms | A | Mon 09:00-10:00, Wed 09:00-10:00
    Algorithms | B | Tue 10:00-11:00
    Databases | A | Tue 10:00-11:00
    Databases | B | Fri 13:00-14:00

## How it works

Depth-first backtracking picks one open section per course. A branch ends immediately if a meeting overlaps any earlier choice on the same day, including the selected travel buffer. Endpoints can touch at zero buffer. The solver counts valid plans and retains the lowest count of changed courses. Equal scores keep the first result in input order. No course is silently dropped.

With n courses, k choices per course and m meetings per choice, a loose worst-case bound is O(k^n n² m²) time and O(n) extra search space. The cap of 20 courses and 100,000 raw combinations keeps the search small. A large number of meetings can still slow the browser.

## Scope and tests

Use Mon through Sun and zero-padded 24-hour times. One weekly pattern, no overnight meetings, no room-specific travel, live seats, linked sections across courses, prerequisites or holiday exceptions. Travel applies between sections. Recheck the final plan with your registrar. Reloading resets the demo.

Node.js 20+ is only needed for tests.

    node --test test.js
    node smoke.js

The smoke test runs the page handlers on a minimal simulated DOM. It does not test browser layout or OS downloads.

## Why this scope?

[Clashing courses](https://www.reddit.com/r/LegalAdviceNZ/comments/1p88gbw/) and [manual section planning](https://www.reddit.com/r/NEU/comments/1pzxff4/) illustrate the problem. [FAST's community timetable generator](https://github.com/Hamza5743/TimeTableGenerator) supports break preferences and multiple choices. SectionShift focuses specifically on minimizing disruption to an existing plan.
