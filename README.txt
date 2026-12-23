BIRTHDAY SURPRISE WEBSITE

1. Unzip the folder.
2. Open config.js in a text editor: her name, your name, letter (any length), balloon messages, "open when" notes, and the note on the back of each Polaroid.
3. Put your photos in the photos folder: 1.jpg, 2.jpg, 3.jpg, moon.jpg (memories) and last.jpg (last page).
   The memories show as a stack: tap to flip, tap again and it goes away to reveal the next.
4. Double-click index.html to preview.
5. To send her a link: drag the whole folder onto https://app.netlify.com/drop
   (Blowing candles with the microphone and vibration only work on the hosted https link. Blow or make a loud sound near the mic.)

LAST PAGE (ASCII eyes)
The last page draws her eyes out of letters and symbols. The picture is photos/eyes.jpg (a 16:9 close-up of her eyes),
stored inside eyes.js so it works even when you double-click index.html.
To use a different picture, replace photos/eyes.jpg with a 16:9 close-up of the eyes and rebuild eyes.js:
  python3 -c "import base64;open('eyes.js','w').write('window.EYES=\"data:image/jpeg;base64,'+base64.b64encode(open('photos/eyes.jpg','rb').read()).decode()+'\";')"
