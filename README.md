# Growmindz LMS UI

Interactive UI design for a learning management system with three roles: student, instructor and admin.
Built with plain HTML, CSS and JavaScript. No install and no build step.

**[Open the live UI](https://psaranraj.github.io/growmindz-lms-ui/)**

## Run it

Open `index.html` in Chrome.

To look around as each role, go to **Sign in** and choose Student, Instructor or Admin.

## Pages

| Role | Pages |
|---|---|
| Public | Home, courses, course details, create account, sign in, payment, certificate check |
| Student | Dashboard, lesson, quiz, coding practice, assignment, final test, leaderboard, certificates, payments |
| Instructor | My courses, course builder, grading |
| Admin | Overview, people, CSV import, batches, payments |

## Folders

```
index.html        Loads the styles and scripts
css/fonts.css     Archivo font
css/style.css     Colours, layout and components
css/motion.css    Animations and page transitions
js/data.js        Sample data and the state that changes while you use it
js/motion.js      Animation helpers
js/app.js         Pages, buttons, forms and page switching
fonts/            Font files and their licence
```

## Status

This is a UI prototype.

- Working: every page, page switching, search and filters, quizzes, running JavaScript practice problems, CSV import checks, CSV download
- Not included: backend, database, real sign-in and real payments
- Courses, prices, people and numbers are sample data
- Changes are kept in memory, so a refresh resets them

## Browser notes

Page transitions need a browser that supports the View Transitions API. Other browsers still show every page, without the transition.
Animations turn off when the device is set to reduce motion.
