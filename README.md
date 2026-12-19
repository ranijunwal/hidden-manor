# Hidden Manor

A 10-level European storybook hidden-object web game built with **HTML5, CSS3, Vanilla JavaScript, Web Audio API, PHP (PDO), and MySQL (XAMPP)**.

- **Play Live:** https://hidden-manor.vercel.app
- **Student Report PDF:** `Hidden_Manor_Report.pdf`

## Features
- **10 Progressive Levels** across 4 European locations: Parisian Café Courtyard, Venetian Canal Study, Alpine Manor Estate, and Royal Midnight Castle Gallery (with interactive Lantern Spotlight in Levels 8–10).
- **105 Custom Painted Objects** loaded from `images/` with automatic emoji fallback (`js/objects.js`).
- **Desktop & Mobile Support** (`100dvh`, zero scroll, mouse & touch).
- **Gameplay Extras:** Fly-to-bar animation, `-5s` wrong-click penalty, combo streak multiplier (`x2`–`x4`), 3 hints per level, Pause/Restart/Mute/Home controls, and Web Audio API sound effects (`js/audio.js`).
- **PHP & MySQL Backend:** Session persistence, server-side score calculation & anti-cheat validation (`api.php`), PDO prepared statements (`config.php`), and automatic `localStorage` fallback when running on static hosting or when MySQL is offline.

## Local XAMPP Setup
1. Copy this folder into `C:\xampp\htdocs\object\`.
2. Start **Apache** and **MySQL** in XAMPP Control Panel.
3. Import `database.sql` in `http://localhost/phpmyadmin`.
4. Open `http://localhost/object/` in your browser.
