// ============================================================================
//  PROJECT DATA — single source of truth for the whole site.
//  To add a project: copy a block, change the fields, drop your files in /media.
//
//  Fields:
//    id        unique slug (used in the URL: project.html?id=...)
//    year      number — projects are grouped/sorted by this
//    title     project name
//    summary   one line shown on the card
//    poster    image shown before the video loads (media/xxx.jpg) — optional
//    video     muted mp4 that autoplays when scrolled into view (media/xxx.mp4)
//    role      your role on the project — optional
//    background  why it existed / the problem (string or array of paragraphs)
//    sections  optional extra blocks — array of either
//                { heading, body }  body = string or array of paragraphs
//                { heading, list }  list = array of bullet strings
//    stack     array of tech used
//    learned   array of takeaways
//    links     array of { label, url } — optional
// ============================================================================

const PROJECTS = [
  {
    id: "vuze-2017",
    year: 2017,
    title: "VUZE",
    summary: "A handmade gestural instrument for live performance. Let the light be a muse.",
    poster: "media/2017-vuze.jpg",
    video: "media/2017-VUZE Project.mp4",
    role: "Creative Technologist · Interaction Developer & Hardware Builder (undergraduate class project)",
    background: [
      "In 2017, as an undergrad, I wanted to be the next Daft Punk or Disclosure. I learned to DJ and produce music, completely ready for stardom. The only problem? Nobody booked me.",
      "Since the stage wouldn't have me, I built my own. VUZE is an interactive physical-computing system designed to give anyone — including myself — the ultimate live-performance experience, under the concept let the light be a muse.",
      "At its core it's a real-time, contactless gestural interface that synchronizes spatial audio synthesis with physical lighting hardware. I couldn't afford commercial gear, so I handcrafted the entire interface from scratch with whatever I could find.",
    ],
    sections: [
      {
        heading: "System architecture",
        list: [
          "Custom drum pads — built from leftover leather-craft materials paired with analog pressure sensors to capture tactile velocity.",
          "Gesture capture — a non-contact motion sensor tracks 3D hand coordinates in the space above the interface.",
          "Data mapping — a custom Max/MSP patch is the central brain, scaling raw coordinate and pressure inputs into MIDI and serial control data in real time.",
          "Synchronized output — the processed signal drives two streams at once: live audio synthesis, and serial data to an Arduino that triggers dynamic NeoPixel lighting.",
        ],
      },
    ],
    stack: [
      "Max/MSP",
      "Arduino",
      "Motion Sensor",
      "NeoPixel LEDs",
      "Pressure Sensors",
      "Serial Communication",
      "MIDI",
    ],
    learned: [
      "Hand-soldered every NeoPixel and component into a custom housing — prototyping grit beats waiting for the perfect gear.",
      "Diagnosed and resolved voltage-drop and power-delivery issues when driving large addressable LED arrays alongside multiple sensors.",
      "Stabilized noisy analog data from the handmade pressure pads with software-side filtering in Max/MSP.",
      "Being a Creative Technologist means bridging human experience with hardware and software — even one solder joint at a time. That guerrilla-prototyping mindset still drives how I build today.",
    ],
    links: [],
  },
  {
    id: "forrest-2018",
    year: 2018,
    title: "ForRest",
    summary: "A querencia in a box — a smart rest device that nudges desk workers to breathe, with light and scent instead of another buzzing alarm.",
    poster: "media/2018-forrest.jpg",
    video: "media/2018-forrest.mp4",
    role: "Creative Technologist · Product Designer & Hardware/IoT Builder (final-semester capstone)",
    background: [
      "I wanted to communicate with a machine. Not the AI kind of story — I mean the Internet of Things. In 2018, before AI ate the room, IoT was the hot keyword, and making a thing that talks to the internet and talks back to you just felt cool.",
      "It was my final semester, and querencia was the phrase of the year. It's a Spanish word — originally the spot in the bullring where a tired bull instinctively returns to catch its breath, and today a term for the space or ritual where you step out of stress and truly rest. I needed one badly: I was preparing for a wedding and job-hunting at the same time. So I built the rest I couldn't find.",
      "ForRest is a rest-care device for desk workers, themed on querencia. A smart cushion measures how long you've been sitting and reports it to the main device on your desk. When you cross the time you set, the main unit quietly glows and breathes out an aroma — a cue to step away, not a nag.",
    ],
    sections: [
      {
        heading: "Design decisions",
        list: [
          "No annoying alarm — I didn't want another buzzer fighting for attention, so the break cue is a soft light and a puff of scent instead of sound.",
          "Actually 'smart' — the point was that you never set a timer per rest. A pressure-sensing cushion talks to the main device, so sitting down starts the clock automatically.",
          "One-time setup — you set your rest interval once in the app; after that the cushion and the device handle the rest between them.",
        ],
      },
      {
        heading: "How it works",
        list: [
          "Set your rest interval once in the app (built on Blynk).",
          "Sit down — the cushion's pressure sensor detects you and the timer starts on its own.",
          "When your set time passes, the desk unit lights up softly and a fan pushes aroma into the air — your signal to take a micro-break.",
        ],
      },
    ],
    gallery: [
      {
        video: "media/2018-forrest-mvp.mp4",
        poster: "media/2018-forrest-mvp.jpg",
        caption: "Early MVP — a potentiometer sets the sitting-time threshold, a button simulates sitting down, and a DC motor spins the propeller. Proving the sit → timer → break loop before anything got smart.",
      },
      {
        video: "media/2018-forrest-demo.mp4",
        poster: "media/2018-forrest-demo.jpg",
        caption: "Live demo (prototype v2) — an IoT link test: hold the toggle button on the Pro Micro and the fan wired to the WeMos D1 spins in response over the network.",
      },
      {
        video: "media/2018-forrest-circuit.mp4",
        poster: "media/2018-forrest-circuit.jpg",
        caption: "Final circuit — the real physical build running live, triggered from the app I made in Blynk.",
      },
    ],
    stack: [
      "Wemos D1 (ESP8266)",
      "Pressure Sensor",
      "BLDC Motor Fan",
      "NeoPixel Ring",
      "Blynk (IoT platform)",
      "3D Printing",
      "Product Modeling",
    ],
    learned: [
      "Designed, modeled, printed, and assembled the entire product body myself — from CAD to a thing you can put on a desk.",
      "Chose a BLDC motor fan specifically to keep the aroma diffusion quiet, so the 'rest' cue never became noise.",
      "Wired two devices to talk over the cloud with Blynk — the cushion reporting sitting time and the main unit acting on it.",
      "The hardest part of a 'smart' object isn't the electronics — it's deciding what it should never ask the user to do. Removing every manual timer was the real design work.",
    ],
    links: [],
  },
  {
    id: "sample-2021",
    year: 2021,
    title: "Mid-career Project",
    summary: "A bigger, more ambitious build.",
    poster: "media/sample-2021.jpg",
    video: "media/sample-2021.mp4",
    role: "Lead Developer",
    background: "Replace this with the story behind the project.",
    stack: ["React", "Node.js", "WebGL"],
    learned: ["What you'd do differently next time."],
    links: [],
  },
  {
    id: "sample-2026",
    year: 2026,
    title: "Latest Project",
    summary: "What you're working on now.",
    poster: "media/sample-2026.jpg",
    video: "media/sample-2026.mp4",
    role: "Creative Technologist",
    background: "The most recent work — keep this at the top.",
    stack: ["TypeScript", "Three.js", "GLSL"],
    learned: ["Where this is heading next."],
    links: [],
  },
];

// Newest first on the main page.
PROJECTS.sort((a, b) => b.year - a.year);
