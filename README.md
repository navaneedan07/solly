# Solly desktop-browser pilot

Start Docker Desktop, extract the complete ZIP into a folder, and run:

```sh
docker compose up --build
```

Open http://localhost:3000 in desktop Chrome or Edge. The server listens on the user's own computer. Each pilot user runs their own copy. To use a different port, set SOLLY_HOST_PORT in .env.

## First session

1. Open the app you want help with. Arrange its window beside Solly.
2. Choose a coaching language and select **Share software screen**. Pick the intended tab or window and verify the preview.
3. Select **Groq vision**. Enter your Groq key in the session key field, or configure it on your own machine as described below. Speak your goal or type it and press Send.
4. Choose **Check this screen**. Look for the instruction and highlight inside Solly. Perform the action in the original app. Check again after the screen changes. Automatic checks send changed frames until paused. You can ask follow-up questions about the same goal. Type `New goal: …` to change tasks.
5. Select **Stop session** to release capture. You can also end sharing in the browser.

## Software questions and YouTube tutorials

Choose **Ask about software** to use the coach with screen sharing off. Open **Groq key and software guides**, pick a lesson or paste a public YouTube link, then select **Learn**. Solly indexes available English, Tamil or Hindi captions. When a video has no accessible captions, use the transcript field. Bundled reference lessons are labelled separately. A title alone cannot teach a workflow.

The browser keeps the ten most recent imports on this device until cleared. Solly retrieves relevant passages for software questions and screen checks and links back to the lesson. With Groq active, the matching excerpt accompanies the question or authorized screen check. This is retrieval over tutorial material. Model weights are unchanged.

## Point at a control

After sharing a window, choose **Point at something** to freeze the preview and pause automatic checks. Click or tap the control in the frozen frame. Arrow keys move the point, and Shift makes larger moves. The magnifier shows the selected area. Choose **Explain point** to ask Groq about that control or use **Find a label** to read a visible English word locally. **Back to live** releases the frozen image. Click and edit in the original app.

## Groq setup

Copy .env.example to .env and paste a Groq API key directly after GROQ_API_KEY=. Restart with docker compose up --build. The model can be overridden using SOLLY_GROQ_MODEL. Obtain a key from https://console.groq.com/keys. Keep your .env private. The project ZIP contains placeholders only.

Each Groq vision check sends the shared image, goal, language and recent guidance through your local Solly server to Groq. Requests use your Groq quota. Screen guidance requires a shareable, visible interface. Small controls, icon-only interfaces and protected windows can limit accuracy. Preview what you share and pause before displaying private information. Sensitive-screen recognition can occur after a frame reaches the provider. Browser voice availability and recognition services vary by browser and language. Typing remains available.

## Key-free screen guidance and practice

**Find a label** reads an image inside your Docker container. Type a visible English label such as “Match case” or “Export”. Solly highlights a unique match and asks for clarification when it cannot distinguish the target. This mode locates text and requires the user to choose the next action.

**Practice** includes interactive design, CRM and video-editing exercises. The Canva-style poster exercise exports a real PNG. The [included demo](submission/Solly-Demo.mp4) shows that exercise. The browser emulator exercises and live screen mode are individually labelled.

## Verification

Run `npm test` with Node 22 or newer to check the coaching logic, session lifecycle and API contracts. Provider integration tests use deterministic responses. The Docker build has no runtime dependency on a pilot user's desktop having Node or Tesseract installed.
