// ============================================================================
//  PROJECT DATA — single source of truth for the whole site.
//  To add a project: copy a block, change the fields, drop your files in /media.
//
//  Fields:
//    id        unique slug (used in the URL: project.html?id=...)
//    year      number — projects are grouped/sorted by this
//    yearLabel optional string shown instead of `year` — for work that spans
//              several years (e.g. "2017–2024") or a specific month
//              (e.g. "2026.12"). A "YYYY.MM" label also sorts newest-first
//              within the same `year`.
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
//    featured  true for Work shown above the R&D section
//    live      URL of a running product — optional; cards get a Try Live link
//    demo      true when the detail page has an in-page interactive demo
//    cardTitle optional name shown on the main-page card
//    cardSummary optional shorter summary for the main-page card
//    portrait  true when the clip/poster is vertical
//    subtitle  optional line under the detail-page title
//    client    optional { label, url } badge linking to the client
//    date      optional display date (e.g. "2026.09"); falls back to yearLabel/year
//    tags      optional array of short role/category labels
//    heroAspect optional CSS aspect-ratio for the detail hero (e.g. "3 / 4")
//    videoPoster optional poster for the detail-page player (defaults to poster)
//    videoControls true to show native video controls on the detail page
//    curriculum optional { heading, items: [{ time, title, body }] }
//    galleries optional extra photo sections:
//              [{ heading, items: [{ image, caption, badge, portrait }] }]
//
//  --- Bilingual values ------------------------------------------------------
//  Any user-facing value may be a plain string or a `{ ko, en }` pair. The
//  pages render everything through `t()` (js/i18n.js), which resolves the pair
//  to the active language and passes plain strings straight through — so
//  language-neutral fields (id, year, poster, video, stack, link URLs, and
//  project names that read the same either way) stay simple strings, and a
//  half-translated entry still renders.
//
//  The pair may wrap a whole array as well as a single string, which is how
//  the prose fields are written here — one `{ ko: [...], en: [...] }` per
//  field rather than a pair per paragraph:
//
//    summary: { ko: "한 줄 요약", en: "One-line summary" },
//    background: { ko: ["문단 1", "문단 2"], en: ["Para 1", "Para 2"] },
//
//  Language follows ?lang=, then localStorage, then the browser (ko → Korean,
//  otherwise English).
// ============================================================================

const PROJECTS = [
  {
    id: "prag-workshop-2026",
    year: 2026,
    yearLabel: "2026.09",
    featured: true,
    portrait: true,
    heroAspect: "3 / 4",
    videoControls: true,
    title: {
      ko: "Cowcowwow × 노플라스틱선데이 — AI 하드웨어 R&D & 워크숍",
      en: "Cowcowwow × No Plastic Sunday — AI Hardware R&D & Workshop",
    },
    cardTitle: {
      ko: "Cowcowwow × 노플라스틱선데이",
      en: "Cowcowwow × No Plastic Sunday",
    },
    cardSummary: {
      ko: "부품을 구하기 어렵고 작은 컴퓨터를 켜야 하는 AI 카메라 대신, 스마트폰처럼 전원만 켜면 되는 손바닥만 한 ESP32-S3 보드로 다시 설계했다. 하드웨어가 처음인 팀도 3시간 만에 자기 AI 카메라를 완성했다.",
      en: "The original AI camera needed scarce parts and a mini computer setup. I rebuilt it on a palm-sized ESP32-S3 board that turns on like a phone, and a team new to hardware finished their own cameras in 3 hours.",
    },
    summary: {
      ko: "원래 참고한 AI 카메라는 부품을 구하기 어렵고, 작은 컴퓨터를 켜는 복잡한 초기 세팅이 필요해 그대로 진행할 수 없었다. 그래서 스마트폰처럼 전원만 켜면 바로 동작하는 손바닥만 한 ESP32-S3 보드로 AI 카메라를 다시 설계했다. 하드웨어를 처음 만져 보는 팀원들도 3시간 만에 자기만의 AI 카메라를 완성하고, AI 코딩 도구로 기능을 바꿔 보았다.",
      en: "The original AI camera reference could not be built as-is: parts were hard to source, and starting a mini Linux computer was too steep for a team new to hardware. I rebuilt the camera on a palm-sized ESP32-S3 board that turns on like a phone. In 3 hours, teammates with no hardware background made and remixed their own working AI cameras.",
    },
    poster: "media/prag-workshop/prag-workshop-05-camera-devices-and-batteries-yellow-crate.jpg",
    video: "media/prag-workshop/prag-workshop-overview.mp4",
    videoPoster: "media/prag-workshop/prag-workshop-poster.jpg",
    client: {
      label: { ko: "주식회사 프래그 (노플라스틱선데이)", en: "PRAG Corp. (No Plastic Sunday)" },
      url: "https://noplasticsunday.com/",
    },
    date: {
      ko: "2026.09.04 · 13:00–16:00 · WAPLACE PRAG",
      en: "2026.09.04 · 13:00–16:00 · WAPLACE PRAG",
    },
    tags: {
      ko: ["기업 워크숍", "AI 카메라", "ESP32-S3"],
      en: ["Team workshop", "AI camera", "ESP32-S3"],
    },
    role: {
      ko: "하드웨어 R&D · 펌웨어 설계 · 워크숍 설계 및 진행",
      en: "Hardware R&D · Firmware Architecture · Workshop Design & Facilitation",
    },
    background: {
      ko: [
        "주식회사 프래그(PRAG Corp.)는 재활용 플라스틱 제품 브랜드 노플라스틱선데이를 운영한다. NFC 스마트 굿즈와 BLE 트래커도 만들고 있지만, 팀은 그다음으로 작은 AI 기기를 직접 만들어 보고 싶어 했다. 하드웨어를 다뤄 본 경험은 없었다.",
        "첫 요청은 사진을 찍고, 생성형 AI가 그 사진을 다시 그려 주는 DIY 카메라 워크숍이었다. 참고한 공개 프로젝트는 OpenAI ImageGenCam이다. 팀원들이 자기 손으로 기기를 만들고, 결과를 바로 확인할 수 있는 3시간 수업이 필요했다.",
      ],
      en: [
        "PRAG Corp. (주식회사 프래그) runs No Plastic Sunday, a recycled-plastic product brand that also makes NFC smart goods and BLE trackers. The team wanted to try making a small AI device with their own hands. They had never worked with hardware before.",
        "The first request was a workshop around a DIY camera that takes a photo, then lets generative AI redraw it. The public reference was OpenAI ImageGenCam. The team needed a 3-hour class where people could build the device themselves and see a result right away.",
      ],
    },
    sections: [
      {
        heading: {
          ko: "R&D와 하드웨어 아키텍처 결정",
          en: "R&D and the hardware architecture decision",
        },
        body: {
          ko: [
            "참고한 OpenAI ImageGenCam은 부품 네 가지로 된 키트다. Raspberry Pi Zero 2 W, Pimoroni Display HAT Mini, PiSugar 3, 그리고 3D 프린트 케이스가 필요하다. 작은 리눅스 컴퓨터를 조립하고 켜는 방식이라, 부품 수급도 어렵고 초기 세팅도 3시간 수업에는 너무 무거웠다.",
            "그래서 나는 구할 수 있는 일체형 모듈 하나로 다시 설계했다. Waveshare ESP32-S3-Touch-LCD-2-C에는 카메라, 터치 화면, microSD, LiPo 배터리가 한 보드에 들어 있다. 전원만 켜면 스마트폰처럼 바로 동작한다.",
            "리눅스에서 돌아가던 AI 카메라 흐름을 작은 원칩 보드에 올리려면, 보드만 바꾸는 것으로는 부족했다. 나는 전용 펌웨어를 처음부터 직접 설계하고 구현한 뒤 GitHub에 공개했다. 메모리가 작은 보드에서도 사진을 찍고, Gemini로 그림을 바꾸고, 화면에 결과를 보여 주게 만들었다.",
            "같은 보드에 펌웨어를 두 개 만든 이유가 있다. esp32-nanobanana-cam은 Gemini AI 카메라 경험용이다. 화면에서 OFF, CRYN(크레용), GHBL(지브리풍), WATR(수채화)를 고른다. esp32-namepad는 이름과 픽셀 그림을 바로 바꿔 보는 디지털 명찰용이다. 참가자가 브레드보드 배선에 지치지 않고, 자기다운 결과물을 가져가게 하려는 구성이었다.",
          ],
          en: [
            "The OpenAI ImageGenCam reference is a four-part kit: a Raspberry Pi Zero 2 W, a Pimoroni Display HAT Mini, a PiSugar 3, and a 3D-printed shell. It asks people to assemble and boot a mini Linux computer. Those parts were hard to source in time, and that setup was too heavy for a 3-hour class.",
            "I re-architected the camera around one sourceable all-in-one module: the Waveshare ESP32-S3-Touch-LCD-2-C, with camera, touch screen, microSD, and LiPo battery on a single board. It turns on like a phone and runs right away.",
            "Moving a Linux AI-camera pipeline onto a small microcontroller takes more than a board swap. I wrote dedicated firmware from scratch, then built and open-sourced it. The board can take a photo, send it through Gemini, and show the new picture on its own screen.",
            "I made two firmwares for the same board on purpose. esp32-nanobanana-cam is the Gemini AI camera: OFF, CRYN for crayon, GHBL for a Ghibli-like look, and WATR for watercolor. esp32-namepad is a digital name badge people can personalize right away. The split let every participant make something of their own without getting worn out by breadboard wiring.",
          ],
        },
      },
      {
        heading: {
          ko: "워크숍 설계 — 팀에 맞춘 AI 작업 방식",
          en: "Workshop design — an AI workflow that fits the team",
        },
        body: {
          ko: [
            "PRAG는 이미 Google Workspace로 일한다. 그래서 AI 코딩 도구로 Google Antigravity를 골랐다. 새 개발 환경을 처음부터 배우게 하지 않고, 팀이 이미 쓰는 구글 계정 흐름 안에서 펌웨어를 바꿔 보게 하려는 선택이었다.",
            "여기에 GitHub에 올려 둔 템플릿 두 개를 바로 열어 쓰게 했다. 개발자가 아닌 팀원도 AI 코딩 도구에게 말로 요청하며 카메라 스타일과 명찰 그림을 고칠 수 있었다. 문법을 오래 설명하기보다, 자기 결과물이 빨리 바뀌는 경험을 먼저 주게 설계했다.",
          ],
          en: [
            "PRAG already works in Google Workspace, so I chose Google Antigravity as the AI coding tool. The team could remix firmware inside a Google-account workflow they already use, without learning a new developer setup first.",
            "I paired that with the two GitHub templates, ready to remix. Teammates who do not write code could ask the AI coding agent, in plain language, to change a camera style or a name-badge drawing. The class was built so people felt ownership quickly, by changing a working device instead of starting from a blank file.",
          ],
        },
      },
      {
        heading: { ko: "결과", en: "Outcome" },
        body: {
          ko: [
            "이번 작업은 가능 여부 확인부터 부품 수급, ESP32-S3 맞춤 펌웨어, 3시간 핸즈온 워크숍까지 한 흐름으로 진행했다. 참가자 전원이 배터리로 동작하는 AI 카메라와 자기만의 픽셀 아트 명찰을 만들어 가져갔다.",
            "수업이 끝난 뒤 참가자들은 완성한 ESP32-S3 카메라를 들고 WAPLACE PRAG 안팎을 걸어 다니며, 그 자리에서 Gemini가 다시 그린 그림을 남겼다. 아래 샘플 갤러리가 그때 찍은 결과다.",
          ],
          en: [
            "I carried the work from the first feasibility check through parts sourcing, custom ESP32-S3 firmware, and the 3-hour hands-on workshop. Every participant left with a battery-powered AI camera and a pixel-art name badge of their own.",
            "After the build, people walked around WAPLACE PRAG and outside with those cameras and captured Gemini-generated artwork on the spot. The sample gallery below is from that walk.",
          ],
        },
      },
    ],
    curriculum: {
      heading: {
        ko: "180분 핸즈온 커리큘럼 — Hello, (Physical Computing) World",
        en: "180-minute hands-on curriculum — Hello, (Physical Computing) World",
      },
      items: [
        {
          time: { ko: "40분", en: "40 min" },
          title: { ko: "셋업", en: "Setup" },
          body: {
            ko: "보드 연결과 Arduino IDE / Google Antigravity 설치",
            en: "Board connection and Arduino IDE / Google Antigravity setup",
          },
        },
        {
          time: { ko: "20분", en: "20 min" },
          title: { ko: "조립", en: "Assemble" },
          body: {
            ko: "ESP32-S3 보드, 카메라, microSD 조립",
            en: "ESP32-S3 board, camera, and microSD assembly",
          },
        },
        {
          time: { ko: "30분", en: "30 min" },
          title: { ko: "Hello, Board!", en: "Hello, Board!" },
          body: {
            ko: "첫 펌웨어 업로드와 터치스크린 / microSD / 카메라 테스트",
            en: "First firmware upload and touchscreen / microSD / camera test",
          },
        },
        {
          time: { ko: "60분", en: "60 min" },
          title: { ko: "코딩", en: "Coding" },
          body: {
            ko: "AI 생성 이미지 카메라 코드 워크스루와, Antigravity로 템플릿을 리믹스하며 커스텀 프롬프트 / 픽셀 아트 명찰 커스터마이즈",
            en: "AI generative-image camera code walkthrough, then remixing the templates in Antigravity to customize prompts and the pixel-art name tag",
          },
        },
        {
          time: { ko: "30분", en: "30 min" },
          title: { ko: "현장 테스트 & 공유", en: "Live test & showcase" },
          body: {
            ko: "완성한 기기 현장 테스트 및 결과 공유",
            en: "Live device testing and team showcase",
          },
        },
      ],
    },
    galleries: [
      {
        heading: { ko: "워크숍 현장", en: "Workshop photos" },
        items: [
          {
            image: "media/prag-workshop/prag-workshop-01-camera-device-at-waplace-prag-sign.jpg",
            portrait: true,
            caption: {
              ko: "WAPLACE PRAG 사인 앞에서 든 ESP32-S3 AI 카메라. 라이브 뷰파인더에 OFF / CRYN / GHBL / WATR 스타일 버튼이 보인다.",
              en: "An ESP32-S3 AI camera held up in front of the WAPLACE PRAG sign, with OFF / CRYN / GHBL / WATR style buttons on the live viewfinder.",
            },
          },
          {
            image: "media/prag-workshop/prag-workshop-02-participants-coding-around-table.jpg",
            caption: {
              ko: "스튜디오 테이블에 둘러앉아 코딩하는 PRAG 팀. 큰 화면에는 Antigravity IDE가, 벽에는 노플라스틱선데이 재활용 플라스틱 키링이 걸려 있다.",
              en: "The PRAG team coding around the studio table, with Antigravity IDE on the big display and No Plastic Sunday recycled-plastic keychains on the wall.",
            },
          },
          {
            image: "media/prag-workshop/prag-workshop-03-device-screen-character-select.jpg",
            portrait: true,
            caption: {
              ko: "참가자의 Waveshare ESP32-S3-Touch-LCD-2-C에 올라간 맞춤 픽셀 아트 디지털 명찰.",
              en: "A participant's Waveshare ESP32-S3-Touch-LCD-2-C displaying a custom pixel-art digital name tag.",
            },
          },
          {
            image: "media/prag-workshop/prag-workshop-04-participant-laptop-ai-generated-image.jpg",
            caption: {
              ko: "ESP32-S3 보드에 연결한 노트북에서 맞춤 픽셀 아트 스프라이트를 그리는 참가자.",
              en: "A participant designing custom pixel-art sprites on a laptop plugged into their ESP32-S3 board.",
            },
          },
          {
            image: "media/prag-workshop/prag-workshop-05-camera-devices-and-batteries-yellow-crate.jpg",
            portrait: true,
            caption: {
              ko: "노란 재활용 플라스틱 크레이트 위에 늘어놓은 완성 ESP32-S3 기기와 LiPo 배터리.",
              en: "Finished ESP32-S3 devices and LiPo batteries laid out on the yellow recycled-plastic crate.",
            },
          },
        ],
      },
      {
        heading: {
          ko: "참가자 DIY ESP32-S3 AI 카메라로 찍은 사진",
          en: "Shot on participants' DIY ESP32-S3 AI cameras",
        },
        items: [
          {
            image: "media/prag-workshop/ai-sample-01-waplace-prag-watercolor.jpg",
            badge: "WATR",
            caption: {
              ko: "WAPLACE PRAG 사인을 수채화 스타일 WATR로 변환한 결과.",
              en: "Watercolor-style WATR output of the WAPLACE PRAG sign.",
            },
          },
          {
            image: "media/prag-workshop/ai-sample-02-atrium-ghibli.jpg",
            badge: "GHBL",
            caption: {
              ko: "WAPLACE PRAG 건물 아트리움을 지브리 스타일 GHBL로 변환한 결과.",
              en: "Ghibli-style GHBL output of the WAPLACE PRAG building atrium.",
            },
          },
          {
            image: "media/prag-workshop/ai-sample-03-studio-pegboard-crayon.jpg",
            badge: "CRYN",
            caption: {
              ko: "노플라스틱선데이 스튜디오 페그보드 벽을 크레용 스타일 CRYN으로 변환한 결과.",
              en: "Crayon-style CRYN output of the No Plastic Sunday studio pegboard wall.",
            },
          },
          {
            image: "media/prag-workshop/ai-sample-04-street-crayon.jpg",
            badge: "CRYN",
            caption: {
              ko: "스튜디오 바깥 거리를 크레용 스타일 CRYN으로 변환한 결과.",
              en: "Crayon-style CRYN output of the street outside the studio.",
            },
          },
        ],
      },
    ],
    stack: [
      "Waveshare ESP32-S3-Touch-LCD-2-C",
      "ESP32-S3",
      "Arduino IDE",
      "Google Antigravity",
      "Gemini API",
      "Camera + microSD + LiPo",
    ],
    learned: {
      ko: [
        "공개된 키트가 좋아 보여도, 팀이 실제로 구하고 켤 수 있는 구성인지부터 확인해야 한다. 가능성 검토가 시제품의 첫 단계다.",
        "하드웨어가 처음인 팀에게는 배선 연습보다, 전원을 켜면 바로 결과가 보이는 기기가 자신감을 만든다.",
        "동작하는 템플릿과, 팀이 이미 쓰는 도구를 함께 주면 사람들은 설명보다 먼저 자기 결과물을 고치기 시작한다.",
      ],
      en: [
        "A published kit is only a starting point. The first prototype step is checking whether the team can actually source it and turn it on.",
        "For a team new to hardware, confidence comes from a device that shows a result as soon as it powers on.",
        "A working template, plus tools the team already uses, gets people editing their own result before a long explanation.",
      ],
    },
    cta: {
      heading: {
        ko: "함께 만들어 볼까요?",
        en: "Want to build something together?",
      },
      body: {
        ko: "AI 하드웨어 시제품 R&D나 팀 핸즈온 워크숍이 필요하시면 편하게 연락 주세요.",
        en: "If your team wants AI hardware prototyping R&D or a custom hands-on workshop, write anytime.",
      },
      label: { ko: "메일 보내기", en: "Send an email" },
      url: "mailto:admin@cowcowwow.kr",
    },
    references: {
      heading: {
        ko: "오픈소스 템플릿 & 참고",
        en: "Open-Source Templates & References",
      },
      items: [
        {
          label: { ko: "OpenAI ImageGenCam (GitHub)", en: "OpenAI ImageGenCam (GitHub)" },
          url: "https://github.com/openai/imagegencam",
        },
        {
          label: { ko: "esp32-nanobanana-cam (GitHub)", en: "esp32-nanobanana-cam (GitHub)" },
          url: "https://github.com/mommocmoc/esp32-nanobanana-cam",
        },
        {
          label: { ko: "esp32-namepad (GitHub)", en: "esp32-namepad (GitHub)" },
          url: "https://github.com/mommocmoc/esp32-namepad",
        },
        {
          label: { ko: "노플라스틱선데이", en: "No Plastic Sunday" },
          url: "https://noplasticsunday.com/",
        },
      ],
    },
    links: [],
  },
  {
    id: "beaverrocks-2026",
    year: 2026,
    yearLabel: "2026.12",
    featured: true,
    portrait: true,
    live: "https://beaverrocks.ahhaohho.com",
    tags: {
      ko: ["LED 월", "웹캠 인터랙션", "전시"],
      en: ["LED wall", "Webcam interaction", "Exhibition"],
    },
    date: {
      ko: "2026.12.18–20",
      en: "Dec 18–20, 2026",
    },
    title: {
      ko: "반짝 우주 탐험대",
      en: "Beaver Rocks — Twinkling Space Expedition",
    },
    summary: {
      ko: "손대지 않고 웹캠만으로 노는 1.5m × 2m LED 월. 8비트 우주 게임, AR 얼굴 필터, 참가자 갤러리가 한 전시 체험존에서 돌아간다.",
      en: "A touchless webcam LED wall, 1.5m × 2m: 8-bit space play, live AR face filters, and a visitor gallery in one exhibition zone.",
    },
    poster: "media/2026-beaverrocks.jpg",
    video: "media/2026-beaverrocks.mp4",
    role: {
      ko: "콘셉트·아이디어 리드 — 라이브 전시 체험존 (BeaverRocks 2026)",
      en: "Concept and idea lead — live exhibition zone (BeaverRocks 2026)",
    },
    background: {
      ko: [
        "BeaverRocks 2026 전시장에 1.5m × 2m LED 월 체험존이 필요했다. 화면을 만지지 않고도, 지나가는 사람이 바로 들어와 놀 수 있어야 했다.",
        "반짝 우주 탐험대는 웹캠 하나로 전신, 미소, 표정, 손가락을 읽어 LED 월을 조작하는 설치 작품이다. 화면은 레트로 8비트 우주 픽셀 아트이고, 얼굴 위에는 왕관 같은 AR 파츠가 실시간으로 붙는다.",
        "메뉴는 손가락 개수로 고른다. 예를 들어 손가락 두 개를 들면 화면을 터치하지 않고 스마일 점프가 선택된다. 전시장 동선 안에서 대기 없이 바로 체험이 시작되도록 만든 구조다.",
      ],
      en: [
        "BeaverRocks 2026 needed a live exhibition zone on a 1.5m × 2m LED wall — something a visitor could walk up to and play without touching a screen.",
        "Twinkling Space Expedition reads the body, a smile, a facial expression, and a finger count from a single webcam. The wall runs in retro 8-bit space pixel art, with live AR face pieces — including a crown — sitting on the visitor's face.",
        "The menu is chosen with a hand gesture. Holding up two fingers selects Smile Jump with no tap required, so the zone can start the moment someone steps into the webcam's view.",
      ],
    },
    sections: [
      {
        heading: { ko: "네 가지 모드", en: "Four interactive modes" },
        list: {
          ko: [
            "전신 점프 — 실제로 점프하면 픽셀 캐릭터가 함께 뛰고, 공중에 뜬 순간을 자동으로 촬영한다.",
            "스마일 점프 — 미소로 우주 암석을 피한다. 웃으면 캐릭터가 점프한다.",
            "표정 연기 챌린지 — 환하게 웃기, 윙크, 입술 내밀기 같은 표정으로 점수를 얻고, 성공할 때마다 자동으로 찍힌다.",
            "우주 갤러리 — 체험 중 찍힌 참가자 순간이 LED 월의 라이브 갤러리에 바로 올라간다.",
          ],
          en: [
            "Full-body Jump — a physical jump makes the pixel character jump, and the installation auto-captures the mid-air pose.",
            "Smile Jump — smile to dodge space rocks. The jump is the smile, not a button.",
            "Facial Expression Challenge — smile brightly, wink, or kiss to score; each successful pose auto-snaps a photo.",
            "Space Gallery — a live participant gallery on the wall, showing the visitor moments captured during play.",
          ],
        },
      },
      {
        heading: { ko: "전시 현장", en: "On the exhibition floor" },
        list: {
          ko: [
            "세로로 세운 LED 월 상단에 웹캠을 달고, 노란 차단 테이프로 플레이 거리를 표시했다.",
            "메인 메뉴에는 네 모드가 나란히 뜨고, 오른쪽 아래 카메라 창에서 손가락 인식 상태가 보인다. 데모 영상 첫 장면에서 손가락 2개가 스마일 점프로 이어진다.",
            "표정 연기 챌린지에서는 왕관 AR 필터를 쓴 참가자가 윙크와 입술 표정을 수행하고, 결과는 2×2 사진 그리드로 모인다.",
            "같은 빌드는 전시장 LED 월뿐 아니라 세로 모니터에서도 돌아간다.",
          ],
          en: [
            "A webcam sits on top of the freestanding LED wall, with a taped barrier marking the play distance.",
            "The main menu shows the four modes side by side, with a camera picture-in-picture confirming the finger count. In the demo, two raised fingers select Smile Jump.",
            "In the Facial Expression Challenge, a visitor wearing the AR crown filter hits wink and kiss prompts; the keepers land in a 2×2 photo grid.",
            "The same build runs on the exhibition LED wall and on a vertical desktop monitor.",
          ],
        },
      },
    ],
    stack: [
      "MediaPipe",
      "Canvas",
      "getUserMedia",
      "LED wall",
      "Webcam",
    ],
    learned: {
      ko: [
        "전시장에서는 터치 UI보다 '이미 서 있는 자리'가 인터페이스다. 웹캠 거리와 차단선이 곧 시작 버튼이 됐다.",
        "손가락 개수처럼 멀리서도 읽히는 제스처가, 작은 화면 버튼보다 큰 LED 월에 맞았다.",
        "자동 촬영은 게임이 끝난 뒤의 기념품이 아니라, 플레이 중에 바로 갤러리로 돌아가야 다음 사람이 구경하고 줄을 선다.",
      ],
      en: [
        "On an exhibition floor the interface is the spot where someone is already standing. Webcam distance and a taped barrier became the start button.",
        "A gesture that reads from across the wall — two fingers, a smile, a jump — fits a large LED surface better than a small on-screen control.",
        "Auto-capture has to return to a live gallery while the next person is still watching, or the installation never gathers a line.",
      ],
    },
    links: [
      {
        label: { ko: "라이브 체험", en: "Try Live" },
        url: "https://beaverrocks.ahhaohho.com",
      },
    ],
  },
  {
    id: "vuze-2017",
    year: 2017,
    demo: true,
    title: "VUZE",
    summary: {
      ko: "라이브 공연을 위해 직접 만든 제스처 악기. 빛을 뮤즈 삼아 연주하다.",
      en: "A handmade gestural instrument for live performance. Let the light be a muse.",
    },
    poster: "media/2017-vuze.jpg",
    video: "media/2017-VUZE Project.mp4",
    role: {
      ko: "크리에이티브 테크놀로지스트 · 인터랙션 개발 및 하드웨어 제작 (학부 수업 프로젝트)",
      en: "Creative Technologist · Interaction Developer & Hardware Builder (undergraduate class project)",
    },
    background: {
      ko: [
        "2017년 학부생 때, 다음 세대의 다프트 펑크나 디스클로저를 꿈꿨다. DJ를 배우고 곡을 쓰며 무대에 설 완벽한 준비를 마쳤지만, 불러주는 곳이 없었다.",
        "무대가 나를 부르지 않으니 직접 만들어보기로 했다. VUZE는 '빛을 뮤즈 삼아'라는 개념 아래, 누구든 직관적이고 몰입감 넘치는 라이브 공연을 펼치도록 제작한 인터랙티브 피지컬 컴퓨팅 시스템이다.",
        "공간 오디오 신디사이징과 조명 하드웨어를 실시간으로 동기화하는 비접촉 제스처 인터페이스가 핵심이다. 상용 장비를 살 형편이 되지 않아 손에 잡히는 재료로 인터페이스 전체를 처음부터 직접 만들었다.",
      ],
      en: [
        "In 2017, as an undergrad, I wanted to be the next Daft Punk or Disclosure. I learned to DJ and produce music, completely ready for stardom. The only problem? Nobody booked me.",
        "Since the stage wouldn't have me, I built my own. VUZE is an interactive physical-computing system designed to give anyone — including myself — the ultimate live-performance experience, under the concept let the light be a muse.",
        "At its core it's a real-time, contactless gestural interface that synchronizes spatial audio synthesis with physical lighting hardware. I couldn't afford commercial gear, so I handcrafted the entire interface from scratch with whatever I could find.",
      ],
    },
    sections: [
      {
        heading: { ko: "시스템 구조", en: "System architecture" },
        list: {
          ko: [
            "커스텀 드럼 패드 — 가죽 공예를 하고 남은 자투리에 아날로그 압력 센서를 붙여 타격 세기를 읽어냈다.",
            "제스처 인식 — 비접촉 모션 센서가 인터페이스 위 허공에서 손의 3D 좌표를 추적한다.",
            "데이터 매핑 — 직접 짠 Max/MSP 패치가 중앙 두뇌 역할을 하며, 원시 좌표와 압력값을 실시간으로 MIDI와 시리얼 제어 신호로 변환한다.",
            "동기화된 출력 — 처리된 신호가 두 갈래로 동시에 나간다. 하나는 실시간 오디오 신디사이징, 다른 하나는 아두이노로 보내는 시리얼 데이터로 네오픽셀 조명을 움직인다.",
          ],
          en: [
            "Custom drum pads — built from leftover leather-craft materials paired with analog pressure sensors to capture tactile velocity.",
            "Gesture capture — a non-contact motion sensor tracks 3D hand coordinates in the space above the interface.",
            "Data mapping — a custom Max/MSP patch is the central brain, scaling raw coordinate and pressure inputs into MIDI and serial control data in real time.",
            "Synchronized output — the processed signal drives two streams at once: live audio synthesis, and serial data to an Arduino that triggers dynamic NeoPixel lighting.",
          ],
        },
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
    learned: {
      ko: [
        "네오픽셀과 부품을 하나하나 직접 납땜해 커스텀 하우징에 넣었다. 완벽한 장비를 기다리는 것보다 일단 만들어보는 끈기가 낫다.",
        "여러 센서와 대형 주소 지정 LED 어레이를 함께 구동할 때 생기는 전압 강하와 전력 공급 문제를 직접 진단하고 해결했다.",
        "직접 만든 압력 패드에서 나오는 지저분한 아날로그 값을 Max/MSP의 소프트웨어 필터링으로 잡았다.",
        "크리에이티브 테크놀로지스트란 납땜 한 점으로라도 사람의 경험과 하드웨어·소프트웨어를 잇는 사람이다. 그때의 게릴라식 프로토타이핑 감각은 지금도 내가 무언가를 만드는 방식의 바탕이다.",
      ],
      en: [
        "Hand-soldered every NeoPixel and component into a custom housing — prototyping grit beats waiting for the perfect gear.",
        "Diagnosed and resolved voltage-drop and power-delivery issues when driving large addressable LED arrays alongside multiple sensors.",
        "Stabilized noisy analog data from the handmade pressure pads with software-side filtering in Max/MSP.",
        "Being a Creative Technologist means bridging human experience with hardware and software — even one solder joint at a time. That guerrilla-prototyping mindset still drives how I build today.",
      ],
    },
    links: [],
  },
  {
    id: "forrest-2018",
    year: 2018,
    title: "ForRest",
    summary: {
      ko: "상자 속에 담아낸 나만의 안식처(케렌시아) — 재촉하는 알람 대신 은은한 빛과 향기로 책상 앞 현대인에게 잠깐의 휴식을 권하는 스마트 휴식 기기.",
      en: "A querencia in a box — a smart rest device that nudges desk workers to breathe, with light and scent instead of another buzzing alarm.",
    },
    poster: "media/2018-forrest.jpg",
    video: "media/2018-forrest.mp4",
    role: {
      ko: "크리에이티브 테크놀로지스트 · 제품 디자인 및 하드웨어/IoT 제작 (졸업 학기 캡스톤)",
      en: "Creative Technologist · Product Designer & Hardware/IoT Builder (final-semester capstone)",
    },
    background: {
      ko: [
        "기계와 대화하고 싶었다. AI 이야기가 아니라 사물인터넷(IoT) 이야기다. AI가 전면에 나서기 전인 2018년에는 IoT가 가장 뜨거운 키워드였고, 인터넷과 신호를 주고받는 물건을 만든다는 것 자체가 매력적으로 다가왔다.",
        "졸업 학기 당시 화두는 '케렌시아'였다. 투우장에서 지친 소가 숨을 고르기 위해 본능적으로 찾는 장소를 뜻하는 스페인어로, 오늘날에는 스트레스에서 벗어나 온전히 쉴 수 있는 공간이나 의식을 의미한다. 결혼 준비와 취업 준비를 병행하며 지쳐 있던 나에게도 휴식이 절실했다. 어디에서도 찾지 못한 쉼을 직접 만들어보기로 했다.",
        "ForRest는 케렌시아에서 영감을 얻은 책상 근무자용 스마트 휴식 케어 기기다. 스마트 방석이 착석 시간을 측정해 책상 위 본체에 전송하고, 설정한 시간이 지나면 본체가 은은하게 빛을 발하며 향을 내보낸다. 억지 알람이 아닌, 잠시 일어나 쉬어가라는 조용한 신호다.",
      ],
      en: [
        "I wanted to communicate with a machine. Not the AI kind of story — I mean the Internet of Things. In 2018, before AI ate the room, IoT was the hot keyword, and making a thing that talks to the internet and talks back to you just felt cool.",
        "It was my final semester, and querencia was the phrase of the year. It's a Spanish word — originally the spot in the bullring where a tired bull instinctively returns to catch its breath, and today a term for the space or ritual where you step out of stress and truly rest. I needed one badly: I was preparing for a wedding and job-hunting at the same time. So I built the rest I couldn't find.",
        "ForRest is a rest-care device for desk workers, themed on querencia. A smart cushion measures how long you've been sitting and reports it to the main device on your desk. When you cross the time you set, the main unit quietly glows and breathes out an aroma — a cue to step away, not a nag.",
      ],
    },
    sections: [
      {
        heading: { ko: "설계 결정", en: "Design decisions" },
        list: {
          ko: [
            "거슬리는 알람은 없다 — 주의를 끌겠다고 울려대는 부저를 하나 더 만들고 싶지 않아서, 휴식 신호를 소리 대신 부드러운 빛과 한 번의 향으로 정했다.",
            "진짜 '스마트'하게 — 쉴 때마다 타이머를 맞추지 않아도 되는 게 핵심이었다. 압력 센서가 달린 방석이 본체와 통신하므로, 앉는 순간 시간이 저절로 흐르기 시작한다.",
            "설정은 한 번뿐 — 앱에서 휴식 주기를 한 번만 정해두면, 그 다음부터는 방석과 본체가 알아서 처리한다.",
          ],
          en: [
            "No annoying alarm — I didn't want another buzzer fighting for attention, so the break cue is a soft light and a puff of scent instead of sound.",
            "Actually 'smart' — the point was that you never set a timer per rest. A pressure-sensing cushion talks to the main device, so sitting down starts the clock automatically.",
            "One-time setup — you set your rest interval once in the app; after that the cushion and the device handle the rest between them.",
          ],
        },
      },
      {
        heading: { ko: "동작 방식", en: "How it works" },
        list: {
          ko: [
            "앱(Blynk로 제작)에서 휴식 주기를 한 번 설정한다.",
            "자리에 앉으면 방석의 압력 센서가 이를 감지하고 타이머가 저절로 시작된다.",
            "설정한 시간이 지나면 책상 위 본체가 은은하게 켜지고 팬이 향을 퍼뜨린다. 잠깐 쉬어가라는 신호다.",
          ],
          en: [
            "Set your rest interval once in the app (built on Blynk).",
            "Sit down — the cushion's pressure sensor detects you and the timer starts on its own.",
            "When your set time passes, the desk unit lights up softly and a fan pushes aroma into the air — your signal to take a micro-break.",
          ],
        },
      },
    ],
    gallery: [
      {
        video: "media/2018-forrest-mvp.mp4",
        poster: "media/2018-forrest-mvp.jpg",
        caption: {
          ko: "초기 MVP — 가변저항으로 착석 시간 기준을 정하고, 버튼으로 앉는 동작을 흉내 내고, DC 모터가 프로펠러를 돌린다. 스마트해지기 전에 앉기 → 타이머 → 휴식으로 이어지는 흐름부터 검증했다.",
          en: "Early MVP — a potentiometer sets the sitting-time threshold, a button simulates sitting down, and a DC motor spins the propeller. Proving the sit → timer → break loop before anything got smart.",
        },
      },
      {
        video: "media/2018-forrest-demo.mp4",
        poster: "media/2018-forrest-demo.jpg",
        caption: {
          ko: "라이브 데모 (프로토타입 v2) — IoT 연결 테스트다. Pro Micro의 토글 버튼을 누르고 있으면 네트워크 너머 WeMos D1에 물린 팬이 반응해 돌아간다.",
          en: "Live demo (prototype v2) — an IoT link test: hold the toggle button on the Pro Micro and the fan wired to the WeMos D1 spins in response over the network.",
        },
      },
      {
        video: "media/2018-forrest-circuit.mp4",
        poster: "media/2018-forrest-circuit.jpg",
        caption: {
          ko: "최종 회로 — 실제로 만든 물리 기기가 Blynk로 만든 앱의 신호를 받아 동작하는 모습.",
          en: "Final circuit — the real physical build running live, triggered from the app I made in Blynk.",
        },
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
    learned: {
      ko: [
        "제품 외형 전체를 직접 설계하고 모델링하고 출력하고 조립했다. CAD 파일에서 책상에 올려둘 수 있는 물건까지.",
        "향을 퍼뜨리는 소리가 조용하도록 일부러 BLDC 모터 팬을 골랐다. '휴식' 신호가 소음이 되면 안 되니까.",
        "Blynk를 활용해 두 기기가 클라우드로 서로 신호를 주고받도록 구현했다. 방석은 착석 시간을 보고하고, 본체는 그에 따라 작동한다.",
        "'스마트'한 제품에서 가장 어려운 건 전자회로가 아니라, 사용자에게 시키지 말아야 할 일을 정하는 것이다. 수동 타이머를 완전히 없앤 게 진짜 디자인 작업이었다.",
      ],
      en: [
        "Designed, modeled, printed, and assembled the entire product body myself — from CAD to a thing you can put on a desk.",
        "Chose a BLDC motor fan specifically to keep the aroma diffusion quiet, so the 'rest' cue never became noise.",
        "Wired two devices to talk over the cloud with Blynk — the cushion reporting sitting time and the main unit acting on it.",
        "The hardest part of a 'smart' object isn't the electronics — it's deciding what it should never ask the user to do. Removing every manual timer was the real design work.",
      ],
    },
    links: [],
  },
  {
    id: "teachable-arm-2019",
    year: 2019,
    featured: true,
    demo: true,
    title: "Teachable Arm",
    summary: {
      ko: "과학창의재단 STEAM 교육 프로그램 연구 결과물. 설치도 코딩도 없이 교사가 몇 분 만에 AI를 학습시킬 수 있는 브라우저 기반 머신러닝 앱과 로봇 팔 키트.",
      en: "A research output from the Korea Foundation for the Advancement of Science and Creativity (KOFAC) STEAM education program: a browser-based machine-learning app and robot-arm kit that let teachers train an AI in minutes — no install, no code.",
    },
    poster: "media/2019-teachable-arm.jpg",
    video: "media/2019-teachable-arm.mp4",
    role: {
      ko: "크리에이티브 테크놀로지스트 · AI/로보틱스 교육 연구 (아트센터 나비, 과학창의재단 STEAM 교육 프로그램)",
      en: "Creative Technologist · AI/Robotics Education Researcher (Art Center Nabi, KOFAC STEAM education program)",
    },
    background: {
      ko: [
        "Teachable Arm은 과학창의재단 STEAM 교육 프로그램 연구 결과물이다. 2019년 아트센터 나비에서 AI·로보틱스 융합 교육 프로그램을 개발했다. 'AI 로봇 팔과 함께 춤을'처럼 학생이 비전 모델을 학습시키면 로봇 팔이 동작으로 응답하는 수업이었다. 시범 수업에서 매번 벽에 부딪힌 것은 학생이 아닌 교사들이었다. 수업을 시작하기도 전에 설치와 환경 설정, 복잡한 배선 문제로 애를 먹었다.",
        "이 문제를 해결하고자 Teachable Arm을 제작했다. 구글 Teachable Machine의 컨셉을 접목한 웹 앱과 하드웨어 키트 조합이다. 교사가 크롬 브라우저를 열고 웹캠으로 세 가지 이미지 클래스를 실시간 학습시키면, 해당 모델이 WebUSB를 통해 마이크로비트와 연결된 3축 서보 로봇 팔을 즉시 구동한다. 별도 설치 없이 브라우저 자체가 하나의 완결된 개발 환경이 된다.",
        "이 키트 덕분에 AI 수업은 소프트웨어 설치와의 씨름에서 '손을 흔들면 로봇 팔이 춤추는' 직관적인 경험으로 탈바꿈했다. 교사의 수업 준비 시간은 절반 이하로 줄었고, 9개 학교 706명의 초·중학생을 대상으로 활발히 활용되었다.",
      ],
      en: [
        "Teachable Arm is a research output from the Korea Foundation for the Advancement of Science and Creativity (KOFAC) STEAM education program. In 2019 I was developing AI·robotics STEAM programs at Art Center Nabi — sessions like 'Dancing with an AI Robot Arm', where students train a vision model and a robot arm answers with movement. The pilot classes had one recurring failure mode, and it wasn't the students: teachers hit a wall of installs, environments, and wiring before class even started.",
        "So we built Teachable Arm: a web app inspired by Google's Teachable Machine, paired with a hardware kit. A teacher opens Chrome, trains three image classes on the webcam in real time — hands, poses, whatever the class invents — and the model drives a 3-axis servo robot arm through micro:bit over WebUSB. Nothing to install; the browser is the whole toolchain.",
        "The kit turned 'AI class' from a software-setup ordeal into show-your-hand-and-the-arm-dances. Teacher onboarding time dropped by more than half, and the program scaled to 706 elementary and middle-school students across 9 schools.",
      ],
    },
    sections: [
      {
        heading: { ko: "동작 방식", en: "How it works" },
        list: {
          ko: [
            "학습 — 웹 앱이 웹캠 프레임을 세 개의 클래스로 모아 브라우저 내부에서 즉시 온디바이스 학습을 수행한다.",
            "연결 — 클릭 한 번으로 WebUSB API를 통해 페이지와 마이크로비트를 연결한다(크롬 지원). 드라이버나 별도 IDE가 필요 없다.",
            "실행 — 인식된 클래스마다 3축 팔의 서로 다른 동작이 실행된다. 마이크로비트와 모터 실드가 서보 모터로 구동되는 세 개의 관절을 움직인다.",
            "위의 데모는 이 흐름을 웹상에서 재구현한 것이다. 학습된 분류기 대신 손 추적이, 물리 로봇 팔 대신 Three.js 3D 모델이 작동한다.",
          ],
          en: [
            "Train — the web app captures webcam frames into three classes and learns them on-device, in the browser, Teachable Machine-style.",
            "Connect — one click pairs the page with a micro:bit over the WebUSB API (hence Chrome-only); no drivers, no IDE.",
            "Perform — each recognized class triggers a different motion on the 3-axis arm: micro:bit + motor shield driving three servo-actuated links.",
            "The demo above re-creates this loop on the web: hand tracking stands in for the trained classifier, and a Three.js model stands in for the aluminium arm.",
          ],
        },
      },
      {
        heading: { ko: "성과", en: "Impact" },
        list: {
          ko: [
            "교사 기술 준비 시간 50% 이상 단축 — 키트 제작의 궁극적 목표 달성.",
            "5개 프로그램, 총 18차시 수업 진행 (9개 학교 706명 학생 대상), 설문 조사 기반 교육 효과성 검증 완료.",
            "한국과학예술융합학회지 제37권(2019년 12월) 논문 게재 — DBpia 기준 21회 인용.",
            "한국과학창의재단 융합인재교육 학술대회에서 과학기술정보통신부 장관상(최우수 논문) 수상.",
          ],
          en: [
            "Teacher tech-onboarding time cut by 50%+ — the barrier the kit was built to remove.",
            "18 class sessions across 5 programs, taught to 706 students in 9 schools, with survey-based effectiveness validation.",
            "Published as a co-authored paper in Korean Science & Art Forum Vol.37 (Dec 2019) — 21 citations on DBpia.",
            "Awarded the Minister of Science and ICT Award (best paper) at the KOFAC STEAM conference.",
          ],
        },
      },
    ],
    stack: [
      "TensorFlow.js (Teachable Machine)",
      "WebUSB",
      "micro:bit",
      "Servo Motors",
      "JavaScript",
      "MakeCode",
    ],
    learned: {
      ko: [
        "가장 다루기 힘든 사용자는 학생이 아니라, 수업 준비 시간이 10분 남짓에 불과한 지친 교사였다. 기술에 가장 서툰 사용자를 기준으로 도구를 설계했더니, 결과적으로 모두가 훨씬 편하게 쓰는 제품이 되었다.",
        "브라우저는 피지컬 컴퓨팅을 배포하기에 과소평가된 환경이다. WebUSB와 온디바이스 ML 덕분에 수업 한 차시를 통째로 잡아먹던 설치 과정을 완전히 없앴다.",
        "아이디어를 앱과 키트, 커리큘럼으로 함께 전달하면서, 기술 이전은 문서의 문제가 아니라 제품의 문제임을 배웠다.",
      ],
      en: [
        "The hardest user isn't the student — it's the exhausted teacher with 10 minutes to set up. Designing for the least-technical stakeholder made the tool better for everyone.",
        "The browser is an underrated deployment target for physical computing: WebUSB + on-device ML removed every install step that used to eat a class period.",
        "Shipping the same idea as app + kit + curriculum taught me that technology transfer is a product problem, not a documentation problem.",
      ],
    },
    links: [
      { label: "GitHub", url: "https://github.com/mommocmoc/teachable-arm" },
      {
        label: { ko: "논문 (DOI)", en: "Paper (DOI)" },
        url: "https://doi.org/10.17548/ksaf.2019.12.30.265",
      },
    ],
  },
  {
    id: "pose-play-music-2020",
    year: 2020,
    featured: true,
    live: "https://pose-play-music.cowcowwow.kr",
    title: "Pose Play Music",
    summary: {
      ko: "포즈로 음악을 연주하는 웹 악기. 아트센터나비 ‘닥터 퓨처’와 한국문화예술진흥원 ‘드림아트랩 4.0’ 미디어아트 교육에 사용했다. 참가자가 각자 학습시킨 포즈 모델을 들고 접속하면, 서로의 연주가 실시간으로 한 화면에 모인다.",
      en: "A web instrument you play with your posture, used in Art Center Nabi's \"Dr. Future\" and Arts Council Korea's \"Dream Art Lab 4.0\" media art education programs. Each participant arrives with a pose model they trained themselves, and everyone's playing lands on one shared screen in real time. The live app is in Korean (Korean UI).",
    },
    role: {
      ko: "크리에이티브 테크놀로지스트 · 프로그램 설계 및 개발 (아트센터나비 ‘닥터 퓨처’, 한국문화예술진흥원 ‘드림아트랩 4.0’)",
      en: "Creative Technologist · Program design and development (Art Center Nabi, Dr. Future; Arts Council Korea, Dream Art Lab 4.0)",
    },
    background: {
      ko: [
        "아트센터나비 ‘닥터 퓨처’와 한국문화예술진흥원 ‘드림아트랩 4.0’ 미디어아트 교육 프로그램에서 이 악기를 사용했다.",
        "AI를 다루는 수업은 대개 화면 앞에 앉은 채로 끝난다. 모델이 무엇을 하고 있는지 눈에 보이지 않으니 학생에게 남는 것은 정확도가 올랐다는 숫자뿐이다. 머리로 이해시키는 대신 몸으로 겪게 하면 어떨까 하는 생각에서 출발했다.",
        "Pose Play Music은 웹캠 앞에 선 사람의 자세를 최대 여덟 개까지 분류해 자세마다 다른 음을 내는 악기다. 참가자는 Teachable Machine에서 자기 몸으로 포즈를 학습시킨 뒤 그 모델의 공유 URL을 접속 화면에 붙여 넣는다. 남이 만들어 둔 악기를 받아 쓰는 것이 아니라, 각자 자기 몸에 맞춘 악기를 들고 들어오는 셈이다.",
        "여기에 서버를 붙여 혼자 놀다 끝나지 않게 했다. Feathers와 Socket.IO로 접속자 전원의 현재 포즈를 주고받아, 누가 지금 어떤 자세를 취하고 있는지가 모두의 화면에 함께 뜬다. 개인 악기 여러 대가 모이면 합주가 된다.",
      ],
      en: [
        "The instrument was used in Art Center Nabi's \"Dr. Future\" and Arts Council Korea's \"Dream Art Lab 4.0\" media art education programs. The live app is in Korean (Korean UI).",
        "Most AI classes end with everyone still sitting in front of a screen. The model's work is invisible, so what the student takes away is a number that went up. I wanted to start somewhere else: let them feel the model instead of being told about it.",
        "Pose Play Music sorts the posture of whoever stands in front of the webcam into as many as eight classes, and gives each one its own note. Participants train the poses on their own bodies in Teachable Machine, then paste that model's share URL into the login screen. Nobody is handed a finished instrument — each person walks in carrying one fitted to their own body.",
        "A server keeps it from being a solitary toy. Feathers and Socket.IO pass every connected player's current pose around, so who is holding which posture right now shows up on everyone's screen. Enough personal instruments in one room make an ensemble.",
      ],
    },
    sections: [
      {
        heading: { ko: "동작 방식", en: "How it works" },
        list: {
          ko: [
            "학습 — 참가자가 Teachable Machine 포즈 프로젝트에서 자기 몸으로 클래스를 만들고, 공유 URL을 접속 화면에 입력한다. 설치할 것이 없다.",
            "연주 — 웹캠 영상 위에 인식된 골격이 겹쳐 그려지고, 클래스마다 C5부터 C6까지의 음이 배정된다. 자세를 바꾸면 음이 바뀐다.",
            "음색 — 사인·톱니·사각·삼각파 네 가지 오실레이터에 카시오 신스, 피아노, 드럼 샘플러를 더해 일곱 가지 중에서 고른다. Tone.js가 음원을 맡는다.",
            "합주 — 접속자 전원의 이름과 지금 취한 자세가 서버를 거쳐 모두의 화면에 실시간으로 뜬다.",
          ],
          en: [
            "Train — the participant builds pose classes with their own body in a Teachable Machine pose project and pastes the share URL into the login screen. Nothing to install.",
            "Play — the detected skeleton is drawn over the webcam feed, and each class is assigned a note from C5 up to C6. Change your posture, change the note.",
            "Timbre — seven voices to choose from: sine, sawtooth, square and triangle oscillators plus Casio, piano and drum samplers, all driven by Tone.js.",
            "Ensemble — every connected player's name and current posture travel through the server and appear on everyone's screen in real time.",
          ],
        },
      },
      {
        heading: { ko: "만들면서 정한 것", en: "Decisions that shaped it" },
        list: {
          ko: [
            "분류 확률이 0.90을 넘고 직전 프레임보다 크게 뛰어오른 순간에만 소리를 내도록 했다. 매 프레임 소리를 내면 악기가 아니라 소음이 된다. 연속적인 확률값을 이산적인 타건으로 바꾸는 이 문턱이 연주감을 좌우했다.",
            "공용 모델 하나를 나눠 쓰지 않고 참가자마다 따로 가져오게 했다. 키와 체형이 다르면 남의 모델은 내 몸을 잘 알아보지 못한다. 이 실패가 오히려 학습 데이터가 무엇인지 설명해 주는 장면이 됐다.",
            "인식된 골격을 화면에 그려 모델이 무엇을 보고 있는지 드러냈다. 소리가 나지 않을 때 참가자가 스스로 원인을 찾을 수 있는 유일한 단서였다.",
          ],
          en: [
            "A sound fires only when a class clears 0.90 confidence and jumps sharply from the previous frame. Firing every frame gives you noise, not an instrument; that threshold — turning a continuous probability into a discrete keystroke — is what decided whether it felt playable.",
            "Rather than sharing one common model, every participant brings their own. A model trained on someone else's height and build reads your body badly — and that failure turned out to be the clearest possible lesson about what training data is.",
            "Drawing the detected skeleton over the video exposed what the model was actually looking at. When no sound came out, it was the only clue a participant had for working out why.",
          ],
        },
      },
    ],
    stack: [
      "Teachable Machine (Pose)",
      "TensorFlow.js",
      "Tone.js",
      "Feathers.js",
      "Socket.IO",
      "Express",
      "jQuery",
      "Heroku",
    ],
    learned: {
      ko: [
        "추상적인 모델을 몸에 연결하자 설명이 필요 없어졌다. 인식이 실패하는 순간이 곧 학습 데이터에 대한 수업이 됐고, 이 접근은 이듬해 Teachable Arm에서 로봇 팔로 이어졌다.",
        "실시간 상호작용에서는 정확도보다 반응의 타이밍이 경험을 좌우한다. 임계값과 트리거 조건을 만지작거린 시간이 모델 자체를 손본 시간보다 길었다.",
        "혼자 쓰는 도구에 서버를 붙여 서로가 보이게 하자 성격이 달라졌다. 각자 연습하던 방이 합주실이 됐다.",
      ],
      en: [
        "Wiring an abstract model to the body removed the need to explain it. Every failed recognition became the lesson about training data — an approach I carried into Teachable Arm the following year, with a robot arm in place of sound.",
        "In real-time interaction, the timing of the response matters more than accuracy. I spent longer tuning thresholds and trigger conditions than I spent on the model itself.",
        "Adding a server so players could see each other changed what the tool was. A room where everyone practised alone became a room where they played together.",
      ],
    },
    links: [
      {
        label: { ko: "라이브 체험", en: "Try Live (Korean UI)" },
        url: "https://pose-play-music.cowcowwow.kr",
      },
      { label: "GitHub", url: "https://github.com/mommocmoc/pose-play-music" },
    ],
  },
  {
    id: "smileface-2022",
    year: 2022,
    yearLabel: "2017–2024",
    demo: true,
    live: "https://smileface-arcade.cowcowwow.kr/",
    tags: {
      ko: ["얼굴 컨트롤러", "아케이드", "접근성"],
      en: ["Face controller", "Arcade", "Accessibility"],
    },
    cardTitle: "Smileface Arcade",
    title: "Smileface",
    summary: {
      ko: "얼굴을 컨트롤러로 활용한 7년의 기록 — 수업 실험에서 시작해 STOVE 정식 출시, 오픈소스 유니티 SDK, 리더보드가 포함된 브라우저 아케이드로 이어진 프로젝트.",
      en: "Seven years of making your face the controller — a class experiment that became a STOVE release, an open-source Unity SDK, and finally a browser arcade with leaderboards.",
    },
    poster: "media/2022-smileface.jpg",
    video: "media/2022-smileface.mp4",
    role: {
      ko: "1인 개발 — 기획, 개발, 아트, 출시, 라이브 운영 전 과정 (스마일게이트 사내 창작 지원 프로그램, 팀 Utsang)",
      en: "Solo developer — design, code, art, release, live ops (Smilegate internal creator program, Team Utsang)",
    },
    background: {
      ko: [
        "기존 키보드, 마우스, 게임패드는 모두 두 손으로 조작하는 것을 전제로 설계되어 있다. 하지만 모든 플레이어가 자유로운 두 손을 가진 것은 아니며, 조작에 편안함을 느끼는 것도 아니다. '웹캠이 이미 얼굴을 보고 있다면, 왜 얼굴은 컨트롤러가 될 수 없을까?'라는 질문에서 출발했다.",
        "이 간단한 질문은 그 위에 빌드한 어떤 개별 프로젝트보다도 오래 유지되었다. 7년에 걸쳐 펼쳐진 하나의 아이디어 이야기다. 처음에는 학생의 작은 실험이었고, 이후 직접 출시한 게임이 되었으며, 다른 개발자들에게 공유한 도구를 거쳐 하나의 시리즈로 발전했다. 각 단계는 이전 단계가 직면한 한계를 넘어서기 위해 탄생했다.",
      ],
      en: [
        "Keyboards, mice and gamepads are all designed around a pair of hands. Not everyone has that, and not everyone plays comfortably with it. I kept coming back to a simple question: if a webcam can already see your face, why isn't your face a controller?",
        "That question outlasted every individual project built on it. What follows is one idea over seven years — first as a student experiment, then a game I shipped alone, then a tool I gave away, then a series. Each step existed because the previous one hit a wall.",
      ],
    },
    sections: [
      {
        heading: { ko: "2017 · 첫 시도", en: "2017 · The first attempt" },
        body: {
          ko: "인터랙티브 디자인 수업에서 처음으로 얼굴 인식 조작을 시도했다. 얼굴 표정으로 연주하는 악기였지만 그다지 흥미롭지 않았다. 이에 방향을 틀어 「Getting Over It」 스타일의 의도적으로 가혹한 난이도의 게임으로 다시 제작했고, 언젠가 정식 출시하겠다는 목표를 세웠다. 3년 후, 나는 스마일게이트에서 일하고 있었다.",
          en: "An interactive design class, and my first go at face recognition: an instrument you played with your face. It turned out to be no fun at all. So I rebuilt it as a deliberately punishing game in the spirit of Getting Over It, promised myself I'd release it properly one day — and then three years went by and I found myself working at Smilegate.",
        },
      },
      {
        heading: {
          ko: "2021 · 사내 창작 리그를 통한 프로토타이핑",
          en: "2021 · Prototype, via the internal creator league",
        },
        body: {
          ko: "스마일게이트의 사내 창작 지원 프로그램에 '팀 Utsang'이라는 이름으로 아껴두었던 얼굴 조작 컨셉을 제출했다. Creative Challenger's League에서 3개월간 완성도 높은 프로토타입을 제작했고, 이어진 Master's League 진출권을 확보했다.",
          en: "Smilegate runs an internal creator support program, and nobody from my department had ever entered. I took the old face-controller idea back into it as Team Utsang. Three months of Creative Challenger's League produced a working prototype, and that prototype won a place in the next stage, Master's League.",
        },
      },
      {
        heading: { ko: "2022 · Smileface.Legend 정식 출시", en: "2022 · Smileface.Legend ships" },
        list: {
          ko: [
            "얼굴 표정이 곧 입력 키가 되는 유니티 어드벤처 플랫포머. 2022년 2월 STOVE 인디에 데모로 출시되어 유저 추천률 100%를 달성했다.",
            "'표정이 곧 메인 게임 메커닉'이라는 원칙에 집중하고 불필요한 요소를 과감히 제거하여 3개월 만에 데모 빌드를 완성했다.",
            "사내 개발자 및 아티스트 동료들과의 플레이 테스트 피드백을 바탕으로 업데이트 백로그의 우선순위를 재정립했다.",
            "플레이를 방해하던 컨트롤러 UI 개선 작업을 최우선으로 배포한 뒤, '얼굴 탄막 회피' 모드를 추가했다.",
            "기획부터 프로토타이핑, 테스트, 데모 출시, 라이브 운영까지 전체 서비스를 1인 개발로 완수했다.",
          ],
          en: [
            "A Unity adventure platformer where your expression is the input — released as a demo on STOVE Indie in February 2022 with a 100% positive recommendation rate.",
            "One person, one core idea: 'your expression is the game mechanic'. Everything that didn't serve it got cut, which is the only reason a demo build existed in three months.",
            "Play-tested internally with developer and artist colleagues, then ordered the update backlog from their feedback rather than my own wish list.",
            "Shipped the controller UI fix first because it blocked people from playing at all; the new 'dodge bullets with your face' mode came second.",
            "Concept, prototype, play test, demo release, live update — the full cycle, solo. It's the cycle I now manage from the other side of the table.",
          ],
        },
      },
      {
        heading: { ko: "2022 · 방향 전환 — SmileFace SDK", en: "2022 · The pivot — SmileFace SDK" },
        body: {
          ko: [
            "풀타임 직장 생활과 게임 개발(레벨 디자인, 아트, 사운드, 프로그래밍)을 병행하며 프로젝트의 스케일이 감당하기 힘들 정도로 커졌다. 멘토의 조언에 따라 프로젝트의 핵심 가치인 '얼굴 조작 레이어'를 분리하여 공개하기로 결단했다.",
            "얼굴 컨트롤러를 독립된 유니티 패키지로 재설계했다. 캔버스에 SmileFaceAnalyzer 프리팹을 배치하고 표정(기쁨, 화남, 놀람) 및 고개 각도를 기존 입력 시스템에 매핑하면 즉시 적용된다. (Unity 2020.3.28f1 기준 제작 및 검증 완료)",
            "다른 개발자들이 복잡한 트래킹 레이어를 직접 구현하지 않고도 얼굴 조작 기법을 활용할 수 있도록 오픈소스로 공개했고, 이후 스마일게이트의 사내 기술 자산으로 이전되었다.",
          ],
          en: [
            "Mid-project I could feel the game outrunning me: level design, art, sound and programming alone, alongside a full-time job. My mentor's advice was to stop guarding the game and give away the part that actually mattered.",
            "So the face controller became a standalone Unity package — drop the SmileFaceAnalyzer prefab onto a canvas, copy the controller template, and map expressions (happy, angry, surprised) and head direction to whatever your game already reads as input. Built and tested on Unity 2020.3.28f1.",
            "I released it open source so other creators could try face control without rebuilding the tracking layer, and Smilegate then acquired it as an internal technical asset — open-source release was a condition of the transfer. Building the tool other people could use turned out to be more exciting than shipping my own game.",
          ],
        },
      },
      {
        heading: "2024 · Smileface.Arcade",
        body: {
          ko: [
            "유니티 빌드는 다운로드와 설치의 장벽이 존재하지만, 얼굴 조작은 웹상에서 즉시 체감할 때 매력이 극대화된다. 이를 해결하기 위해 전체 시스템을 브라우저 전용으로 재구축한 'Smileface.Arcade'를 제작했다.",
            "SmileFace.Dino.Run과 SmileFace.Bird 2종의 아케이드 게임을 출시했다. SvelteKit과 Phaser 3를 기반으로 작동하며, face-api.js를 도입해 자바스크립트로 트래킹 로직을 전환했다. 미소 점수가 0.8을 넘으면 점프 신호가 발송되며, 모델이 사이트 자체에서 제공되어 사용자의 이미지 데이터가 외부로 유출되지 않는다.",
            "리더보드(Supabase), 표정 동기화 캐릭터 스프라이트, 개인정보 처리방침, Google AdSense 등을 통합하여 1인 개발 서비스로서의 자립 가능성까지 검증했다.",
          ],
          en: [
            "The last wall was distribution. A Unity build means a download, a platform page, a decision — and face control is the kind of thing you have to feel to get. So I rebuilt the whole idea for the browser: Smileface.Arcade, a small arcade site where a link is the entire install step.",
            "Two games shipped — SmileFace.Dino.Run and SmileFace.Bird, my takes on the endless runner and Flappy Bird. Both run on Phaser 3 inside SvelteKit, and the face controller was rewritten in JavaScript with face-api.js: a tiny face detector plus an expression model, polled ten times a second, firing a jump when your 'happy' score passes 0.8. The models are served from the site itself, so tracking never leaves the visitor's machine.",
            "This time I built the parts around the game too, the ones a solo game demo never needs: weekly and all-time leaderboards on Supabase, sprites that smile back when you do, an analytics stack, a sitemap and privacy policy, and AdSense — an honest attempt to find out whether a face-controlled arcade could pay for itself.",
          ],
        },
      },
      {
        heading: { ko: "위 데모에 대하여", en: "About the demo above" },
        body: {
          ko: "상단 데모는 SmileFace.Dino.Run을 본 페이지용으로 재구성한 버전이다. MediaPipe FaceLandmarker를 사용해 미소 블렌드셰이프 값을 감지하여 점프를 처리하며, 고개를 숙이는 모션을 새로 추가해 조작감을 한층 강화했다.",
          en: "This is my re-creation of SmileFace.Dino.Run, rebuilt for this page: the original used face-api.js on Phaser, while here MediaPipe FaceLandmarker reads a smile blendshape for the jump. Ducking on a head tilt is new — that one comes from the head-direction input the Unity SDK exposed but the arcade games never used.",
        },
      },
    ],
    stack: [
      "Unity",
      "C#",
      "OpenCV",
      "SvelteKit",
      "Phaser 3",
      "face-api.js",
      "Supabase",
      "STOVE Indie",
    ],
    learned: {
      ko: [
        "개발 범위를 줄이는 것은 비전을 포기하는 것이 아니다. 핵심 메커닉 하나에 집중했기에 비로소 유저들에게 완결된 서비스를 제공할 수 있었다.",
        "내가 만든 가장 가치 있는 자산은 게임 자체가 아닌 그 바탕이 된 인프라 레이어였다. SDK로의 전환이 서비스보다 긴 생명력을 부여해 주었다.",
        "접근성은 단순 체크리스트가 아닌 디자인적 과제다. '두 손 조작이 어려운 사용자'라는 질문에서 시작했기에 보다 독창적인 매커닉이 탄생했다.",
        "경험이 핵심인 아이디어일수록 유통 방식 자체가 제품 디자인의 일부가 된다. 설치형 빌드에서 웹 브라우저 링크로의 전환이 유저 접점을 폭발적으로 확장시켰다.",
        "만들기, 출시, 피드백 읽기, 우선순위 정하기, 업데이트, 그리고 스스로 비용을 감당할 수 있는지까지 — 메이커로서 전체 사이클을 직접 돌려 본 경험이, 지금은 그 과정이 얼마나 드는지 짐작하지 않고 관리하게 해 준다.",
      ],
      en: [
        "Cutting scope isn't losing the vision — keeping exactly one core mechanic is what got a build in front of players at all.",
        "The most valuable thing I made wasn't the game; it was the layer underneath it. Giving that away as an SDK outlived the game itself.",
        "Accessibility is a design brief, not a checklist item. Starting from 'who can't use a gamepad' produced a more interesting game than starting from a genre.",
        "For an idea people have to feel before they get it, distribution is part of the design. Moving from a Unity download to a browser link did more for reach than any feature I added.",
        "Running the whole cycle as a maker — build, ship, read feedback, prioritize, update, then try to make it pay — is what lets me manage that process now without guessing at what it costs.",
      ],
    },
    links: [
      {
        label: { ko: "Smileface.Arcade (웹 서비스)", en: "Smileface.Arcade (Web)" },
        url: "https://smileface-arcade.cowcowwow.kr/",
      },
      { label: "SmileFace SDK (GitHub)", url: "https://github.com/mommocmoc/SmileFaceSDK" },
      {
        label: { ko: "STOVE 데모", en: "Demo on STOVE" },
        url: "https://indie.onstove.com/ko/games/780",
      },
      {
        label: { ko: "프로토타입 영상", en: "Prototype video" },
        url: "https://youtu.be/YoOU4lEbE3k",
      },
    ],
  },
  {
    id: "say-00-cam-2026",
    year: 2026,
    live: "https://say-00-cam.cowcowwow.kr/",
    tags: {
      ko: ["음성 AI", "카메라", "에이전트"],
      en: ["Voice AI", "Camera", "Agent"],
    },
    title: 'Say "00" Cam',
    summary: {
      ko: '"세이 ○○"라고 외치면 자동으로 셔터를 누르고, 사진 속 피사체를 지정한 재질로 실시간 합성해 내는 음성 AI 카메라.',
      en: 'A voice-activated AI camera: say "Say ○○" out loud and it shoots, then rebuilds the subject in whatever material you named.',
    },
    role: {
      ko: "1인 개발 — 에이전트 워크플로, 백엔드, 프런트엔드 (개인 프로젝트)",
      en: "Solo developer — agent workflow, backend, frontend (personal project)",
    },
    background: {
      ko: [
        '카메라는 이미 우리를 말하도록 길들여 놓았다. "김치"나 "치즈" 같은 말은 단어의 탈을 쓴 셔터 신호다. 말하면 찍힌다. 여기서 아이디어를 얻었다. 내가 뱉은 단어가 단순한 셔터 역할을 넘어 사진 속 피사체가 무엇으로 변할지 정하는 명령어라면 어떨까?',
        'Say "00" Cam은 음성을 지속해서 감지하는 아이폰 카메라 스타일의 웹 앱이다. "세이 치즈", "세이 돌", "세이 솜사탕"처럼 명령어를 인식하면 알아서 셔터를 누르고 그 프레임을 Gemini 에이전트에 전달한다. 에이전트는 구도와 배경을 유지한 채 메인 피사체만 해당 재질로 다시 생성한다.',
        "동시에 구글 Agent Development Kit 2.0으로 완성도 높은 시스템을 구축해보려는 시도이기도 했다. 단순 챗봇이 아닌, 이미지 생성 모델 앞단에 안전 가드레일을 구축한 그래프 워크플로다.",
      ],
      en: [
        'Every camera has already trained us to talk to it. "Say cheese" is a shutter cue disguised as a word — you say it, the photo happens. I wanted to take that literally: what if the word you say isn\'t just the trigger, but the instruction for what the photo becomes?',
        'Say "00" Cam is an iPhone-camera-style web app that listens continuously. Say "Say cheese", "Say stone", "Say candy" — it hears the phrase, fires the shutter on its own, and hands the frame to a Gemini agent that re-renders the main subject in that material while keeping the composition and background intact.',
        "It was also my excuse to build something real on Google's Agent Development Kit 2.0 — not a chatbot, but a graph workflow with a hard safety gate in front of an image model.",
      ],
    },
    sections: [
      {
        heading: { ko: "ADK 2.0 그래프", en: "The ADK 2.0 graph" },
        list: {
          ko: [
            "3개의 노드와 1개의 루트 Workflow로 구성. 안전 가드레일, 이미지 변환, 출력 포맷터를 ADK 2.0 튜플 엣지로 연결해 가드레일 판정에 따라 다음 노드가 동적으로 선택된다.",
            "1번 노드 — 안전 가드레일: 2단계 하이브리드 검증 구조다. 1차 키워드 필터가 유해 요청을 모델 호출 없이 0.001초 만에 차단하고, 통과한 항목만 gemini-2.5-flash 문맥 검사로 넘어간다. 단어 블랙리스트 방식이 놓치기 쉬운 문맥상 유해 표현을 정밀하게 가려내면서도 멀쩡한 단어가 억울하게 차단되는 오탐을 최대로 줄였다.",
            "2번 노드 — 변환 노드: gemini-3.1-flash-lite-image 모델이 지정된 재질로 피사체를 생성한다. 모델 응답 실패 시에도 PIL 기반 시각적 폴백을 적용해 안정성을 높였다.",
            "3번 노드 — 포맷터: 정상 생성 및 차단 케이스의 응답 형식을 일관되게 정형화하여 프런트엔드에서 동일한 페이로드로 결과물 또는 경고 안내를 렌더링하도록 처리했다.",
          ],
          en: [
            "Three nodes, one root Workflow: a safety guardrail, the image transform, and an output formatter — wired with ADK 2.0's dictionary-routed tuple edges so the guardrail's verdict picks the next node instead of an if-statement buried in a handler.",
            "Node 1 — Safety guardrail: a two-stage hybrid. A keyword pass blocks nudity, gore and drug prompts in ~0.001s with no model call at all; only what survives goes to a gemini-2.5-flash context check, which catches the phrasings a word list can't while avoiding over-blocking innocent words.",
            "Node 2 — Transform: gemini-3.1-flash-lite-image generates the subject in the requested material, with a PIL-based visual fallback so the app still returns something when the model call fails.",
            "Node 3 — Format: normalizes both paths — a successful transform and a blocked request — into one response shape, so the frontend renders a result sheet or a guardrail toast from the same payload.",
          ],
        },
      },
      {
        heading: {
          ko: "계속 듣게 하되, 헛발질하지 않게",
          en: "Making continuous listening not misfire",
        },
        body: {
          ko: [
            'Web Speech API를 연속 모드로 켜면 중간 결과가 계속 흘러들어온다. "솜사탕"을 말하면 "솜", "솜사", "솜사탕" 순으로 도착한다. 그대로 두면 한 문장에 사진 세 장이다.',
            "해법은 규칙 두 개다. isFinal이 붙은 결과에만 반응할 것, 그리고 촬영 후 2.5초는 쉴 것. 이 둘이 합쳐지면 추측이 계속 갱신되는 시끄러운 스트림이 발화 한 번에 셔터 한 번으로 정리된다. 고장 난 것처럼 보이는 데모와 시리처럼 느껴지는 데모의 차이가 여기서 갈린다.",
          ],
          en: [
            'Web Speech API in continuous mode streams interim results, which means the Korean word "솜사탕" (cotton candy) arrives as "솜", then "솜사", then "솜사탕". Naively, that\'s three photos for one sentence.',
            "The fix is two rules: only act on results flagged isFinal, and hold a 2.5-second cooldown after each capture. Together they turn a noisy stream of partial guesses into exactly one shutter per utterance — the difference between a demo that looks broken and one that feels like Siri.",
          ],
        },
      },
      {
        heading: {
          ko: "아이폰 카메라 UI, 그리고 5MB의 벽",
          en: "iOS camera UI, and the 5MB wall",
        },
        list: {
          ko: [
            "이중 링 셔터, 플래시 HUD, 그리드 토글, 전·후면 전환을 갖춘 풀스크린 뷰파인더. 글래스모피즘과 스프링 애니메이션을 입혀서, AI가 하는 일이 이미 손에 익은 인터페이스 안에서 벌어지게 했다.",
            "결과는 iOS 스타일 슬라이드업 시트로 올라온다. 원본 ↔ 변환 탭으로 비교하고, 원본 해상도로 내려받는다.",
            "히스토리는 LocalStorage에 남는데 용량이 5MB 남짓이라 생성 이미지 몇 장이면 QuotaExceededError가 난다. 그래서 저장본은 280px 썸네일로 압축한다. 갤러리는 기록을 다 들고 있고, 다운로드는 여전히 원본을 준다.",
          ],
          en: [
            "A full-screen viewfinder with a double-ring shutter, flash HUD, grid toggle and front/back camera switch — glassmorphism and spring animations, so the AI part arrives inside an interface people already know how to hold.",
            "Results open in an iOS-style slide-up sheet with Original ↔ Transformed tabs and a full-resolution download.",
            "History lives in LocalStorage, which caps out around 5MB — a couple of generated images and it throws QuotaExceededError. Saved entries are compressed to 280px thumbnails, so the gallery keeps its whole history and the download still serves the full-size file.",
          ],
        },
      },
    ],
    stack: [
      "Google ADK 2.0",
      "Gemini (3.1 Flash Lite Image / 2.5 Flash)",
      "FastAPI",
      "Python",
      "Web Speech API",
      "MediaDevices / getUserMedia",
      "Vanilla JS + CSS",
      "Docker · Cloud Run",
    ],
    learned: {
      ko: [
        "에이전트 그래프가 값을 하는 순간은 노드가 출력만 바꾸는 게 아니라 경로를 바꿀 때다. 가드레일을 나가는 엣지가 둘인 노드로 만들었더니, '차단'이 코드 어딘가에서 던져지는 예외가 아니라 시스템을 통과하는 정식 경로가 됐다.",
        "싼 검사를 먼저. 키워드 목록은 공짜에 가깝고 뻔한 건 다 걸러내니, LLM은 애매한 것만 본다. 안전성은 그대로인데 지연 시간과 토큰 비용은 몇 분의 일이다.",
        "음성 인식은 단어를 주지 않는다. 계속 고쳐 쓰는 추측의 흐름을 준다. 음성 트리거 작업의 대부분은 그 추측이 언제 끝났는지 판단하는 일이었다.",
        "브라우저 저장 용량은 나중에 고칠 버그가 아니라 설계 조건이다. 무엇을 작게 저장하고 무엇을 원본으로 내줄지 정하는 데서 갤러리 구조가 나왔다.",
        "생성 모델을 사람들이 이미 몸으로 아는 인터페이스로 감싸는 편이, 프롬프트를 다듬는 것보다 체감 사용성에 훨씬 크게 기여했다.",
      ],
      en: [
        "An agent graph earns its keep when a node can change the route, not just the output. Making the guardrail a node with two outgoing edges meant 'blocked' became a first-class path through the system instead of an exception thrown somewhere in the middle.",
        "Cheap checks first: a keyword list costs nothing and catches the obvious cases, so the LLM only sees the ambiguous ones. Same safety, a fraction of the latency and the token bill.",
        "Speech recognition doesn't give you words, it gives you a stream of revised guesses. Most of the work in a voice trigger is deciding when the guess is done.",
        "Browser storage limits are a design constraint, not a bug to fix later — deciding what gets stored small and what gets served full-size shaped the whole gallery.",
        "Wrapping a generative model in an interface people already have muscle memory for does more for how usable it feels than any prompt tuning did.",
      ],
    },
    links: [
      {
        label: { ko: 'Say "00" Cam (웹 서비스)', en: 'Say "00" Cam (Web)' },
        url: "https://say-00-cam.cowcowwow.kr/",
      },
      {
        label: { ko: "소스 코드 (GitHub)", en: "Source (GitHub)" },
        url: "https://github.com/mommocmoc/say-00",
      },
    ],
  },
];

// Newest first on the main page. Same-year work with a "YYYY.MM" yearLabel
// sorts by that month; anything else keeps `year` and the original order.
(function () {
  function projectSortKey(p) {
    const label = typeof p.yearLabel === "string" ? p.yearLabel : "";
    const month = /^(\d{4})\.(\d{2})$/.exec(label);
    if (month) return Number(month[1]) * 100 + Number(month[2]);
    return (p.year || 0) * 100;
  }
  PROJECTS.sort((a, b) => projectSortKey(b) - projectSortKey(a) || b.year - a.year);
})();
