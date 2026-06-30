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
