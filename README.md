# A Little World For Nermin

A romantic apology website. Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Structure

```
nermin-website/
  index.html
  css/style.css
  js/main.js
  assets/
    images/01.jpg ... 10.jpg   (the 10 personal photos, original resolution)
    audio/song.mp3             (the background song, 3:03)
    fonts/                     (Arabic and English fonts, self-hosted)
```

All paths are relative, so it works from any folder or host.

## The music

The song is `assets/audio/song.mp3`. The player (play/pause, mute, visualizer) is wired to that file.
It never starts on page load. It starts when she taps "ابدئي الحكاية" or the music button, and it loops.
To change the song, replace `assets/audio/song.mp3` with another MP3 using the same name.
If the file is missing, the player hides itself and nothing breaks.

## Deploy on Netlify (free, about 2 minutes)

1. Go to https://app.netlify.com/drop and sign in.
2. Drag the whole `nermin-website` folder (or unzip the ZIP and drag the unzipped folder) onto the page.
3. Netlify gives you a link like `https://random-name.netlify.app`.
4. Optional: Site settings, Change site name, to pick something nicer.
5. Send the link to Nermin on WhatsApp.

Open it once on your own phone first and tap the start button to check the music plays.

## Run it locally

```
cd nermin-website
python3 -m http.server 8000
```

Then open http://localhost:8000
