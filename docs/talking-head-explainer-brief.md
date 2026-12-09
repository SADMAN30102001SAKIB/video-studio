# Talking-head explainer brief (written by the user, first used for video 1)

Talking-Head + Reference-Inspired Motion Graphics Explainer Video
You are an expert video editor, motion graphics designer, creative director, audio synchronization specialist, and Remotion developer.
Your task is to analyze all supplied files and create a professional, cinematic, information-rich vertical explainer video using the original talking-head footage, original voice-over, supplied subtitles, avatar image, and reference video.
This is a real production project, NOT a demo. Prioritize precise synchronization, professional visual storytelling, clean typography, and reliable project structure.
1. PROVIDED FILES — EXACT FILE MAPPING
I will attach these five files:
File  — Subtitle SRT
Contains the original subtitle text.
Preserve the exact wording, spelling, punctuation, English terms, names, and numbers.
Do not rewrite or paraphrase.
File  — Original Audio MP3
This is the MASTER narration audio.
All voice, subtitle, and motion graphic timing must follow this audio.
File  — Main Video MP4
Original talking-head footage featuring the speaker.
Use the speaker's real face, expressions, gestures, and body movements.
Preserve the original appearance and natural movement.
File  — Reference Video MP4
This is the visual and motion graphics style reference.
Carefully analyze its animation style, transitions, typography, composition, colors, movement, and visual storytelling.
Recreate its visual language, not its actual content.
File  — Avatar PNG
Use this supplied avatar as a persistent brand identity element.
Preserve the original design, transparency, proportions, and appearance.
Do not confuse the purpose of these files. Each file has a specific role.

2. VIDEO TECHNICAL SPECIFICATIONS
Final video specifications:
Aspect Ratio: 9:16
Resolution: 2160 × 3840 (4K UHD)
Frame Rate: True 60 FPS
Format: MP4
Video Codec: H.264
Pixel Format: yuv420p
Audio Codec: AAC
Audio Bitrate: Target 320 kbps, if supported
Rendering: Native 4K composition and rendering
Do not render at 1080p and upscale it to 4K.
A preview version may use 1080 × 1920 at 60 FPS.
If native 4K at 60 FPS is not technically supported, report the limitation and request approval before changing the final specifications.

3. COMPOSITION — DYNAMIC LAYOUT SYSTEM
This is one of the most important requirements.
The video must use three different composition modes intelligently.
Mode A — Strict 50/50 Split-Screen (Default Layout)
The default composition must be:
TOP 50%: Custom motion graphics / animated B-roll.
BOTTOM 50%: Original talking-head video.
CENTER: Subtitle positioned around the dividing area between the two sections.
Both sections must occupy exactly 50% of the video frame.
The talking-head footage must remain clearly visible, with the speaker's face properly framed.
The upper section must contain meaningful animated visuals related to the narration.
Do not make the upper section look like a simple static image or screenshot.
Mode B — 100% Full-Screen Talking-Head
At selected moments, transition to the original speaker occupying the entire 9:16 frame.
Use this composition when:
The speaker delivers an important statement.
The speaker introduces a topic.
The narration contains an emotional or personal message.
A strong hook or important claim is being delivered.
The speaker gives an opinion, recommendation, or direct explanation.
A CTA or concluding message is delivered.
The speaker should become the primary visual focus.
Use appropriate cropping and positioning. Never crop the face awkwardly.
Mode C — 100% Full-Screen Motion Graphics
At selected moments, use full-screen custom motion graphics.
Use this composition when:
Explaining complex technology.
Demonstrating website or software functionality.
Explaining a dashboard or business workflow.
Showing processes, systems, data, or technical concepts.
A visual explanation requires more screen space.
The talking-head footage would reduce the clarity of the explanation.
The graphics must occupy the entire 9:16 frame.
Composition Decision Rules
Analyze the complete narration before deciding where to use each composition.
Use 50/50 Split-Screen as the default.
Switch to full-screen face when the speaker's presence adds more value.
Switch to full-screen motion graphics when the visual explanation needs more space.
Return to split-screen when both the speaker and visual explanation are useful together.
Transitions must feel intentional, smooth, and professionally edited.
Do not switch layouts randomly or excessively.
Do not force every scene into the same composition.

4. MOTION GRAPHICS — REFERENCE VIDEO STYLE
IMPORTANT: In this project, B-roll means custom-created motion graphics inspired by the supplied Reference Video.
It does NOT mean random stock footage or unrelated real-world video clips.
First, analyze the entire Reference Video carefully.
Identify:
Animation style
Motion behavior
Transition techniques
Typography style
Color palette
Composition
Visual hierarchy
Animation speed
Graphic elements
Layering and depth
Overall visual storytelling
Use these findings to establish a consistent visual design system.
Create Custom Motion Graphics Such As:
Animated illustrations
Kinetic typography
Animated website interfaces
Software UI visualizations
Dashboard animations
Charts and data visualizations
Process diagrams
Workflow animations
SVG/CSS-based icons
Animated cards and interface elements
Visual metaphors
Layered cinematic graphic compositions
Use custom-designed SVG, CSS, and React animations where appropriate.
Do not use emoji as icons.
Match Graphics With Narration
Examples:
When the speaker says "Website", show an animated browser or website interface.
When the speaker says "Dashboard", show a dashboard visualization.
When discussing business operations, show a relevant workflow.
When explaining a problem, visually represent the bottleneck.
When explaining a solution, animate the solution process.
When discussing technology, use appropriate network, cloud, or data visualizations.
When discussing growth, show meaningful animated charts.
Every visual must communicate the exact idea being discussed.
Do not introduce a visual before its corresponding topic is spoken.
Do not show an outdated visual after the narration has moved to another topic.
Strict Visual Restrictions
No random stock footage.
No unrelated B-roll.
No repetitive generic templates.
No excessive transitions.
No unnecessary visual clutter.
No emoji-based graphics.
No static screenshots as the primary motion graphics style.
No fabricated business results or website data.
No fake software actions presented as real functionality.
The final result should feel like a professionally designed technology/business explainer.

5. AUDIO — MASTER SYNCHRONIZATION SOURCE
The supplied MP3 is the master audio source.
The entire edit must follow its exact timeline.
The Main Video is primarily the visual source for the speaker.
Audio Rules
Preserve the original voice.
Preserve the original accent and pronunciation.
Preserve natural pauses and breathing.
Preserve the original speaking speed.
Preserve the original emotional delivery.
Do not generate a replacement voice.
Do not use AI voice cloning.
Do not change narration speed to fit the visuals.
Do not cut or rearrange narration.
Do not play duplicate narration tracks simultaneously.
You may apply subtle professional audio processing:
Noise reduction
EQ
Compression
De-essing
Loudness normalization
Do not overprocess the voice.
Audio and Main Video Alignment
Compare the MP3 with the Main Video.
Check whether both contain the same narration and determine whether their starting timestamps match.
If there is a start offset, calculate and apply the correct offset.
Do not automatically assume that both files start at 00:00 with identical timing.
The original MP3 must remain unchanged in the project assets.

6. SUBTITLE — EXACT WORDING AND TIMING
The supplied SRT is the authoritative source for subtitle wording.
The MP3 is the authoritative source for subtitle timing.
This distinction is mandatory:
MP3 determines WHEN the words are spoken.
SRT determines WHAT words must appear.
Preserve Original Text
Do not:
Rewrite subtitles.
Paraphrase sentences.
Translate the text.
Summarize narration.
Invent additional subtitles.
Remove spoken words from the supplied subtitle content.
Change English technical terms.
Change names, numbers, or punctuation.
If the SRT text conflicts with the actual spoken narration, report the exact discrepancy and timestamp. Do not silently rewrite the supplied text.
Accurate Subtitle Synchronization
Do not blindly trust the original SRT timestamps.
Analyze the MP3 and verify every subtitle against the actual spoken audio.
Use waveform analysis and word-level forced alignment where possible.
If the supplied timestamps are inaccurate, correct the timing while preserving the exact original subtitle wording.
Generate word-level timing data internally, then group words into natural, readable subtitle phrases.
Each subtitle must:
Appear when the corresponding speech begins.
Disappear when the corresponding phrase ends.
Respect natural pauses.
Follow the actual voice timing.
Avoid overlapping with the next subtitle.
Avoid appearing too early or too late.
Do not use arbitrary fixed-duration subtitles.
Do not force every subtitle to remain on screen for two seconds.
Do not estimate subtitle timing from sentence length.
Subtitle Design
Use a professional and readable style.
Recommended Bengali fonts:
Hind Siliguri
Noto Sans Bengali
Design requirements:
White primary text.
Subtle warm yellow/gold keyword highlights.
Professional shadow or outline for readability.
Proper Bengali conjunct shaping.
Consistent typography.
Clean line breaks.
Appropriate subtitle width.
No unnecessary decorative animation.
Never animate Bengali characters in a way that breaks their conjuncts or glyph shaping.
Keep subtitles readable in all three composition modes.
Subtitle positioning may adapt to the layout, but subtitle timing must never change simply because the composition changes.

7. THREE-WAY SYNCHRONIZATION SYSTEM
Voice, subtitles, and motion graphics must work as one synchronized editing system.
This is a strict requirement.
Synchronization Logic
Original MP3 determines the exact narration timeline.
SRT determines the exact subtitle wording.
Reference Video determines the motion graphics visual language.
Main Video provides the speaker's original visual performance.
Every motion graphic must be aligned with the spoken concept.
For every important spoken phrase, coordinate:
Voice timing
Subtitle entrance
Subtitle exit
Keyword highlight
Motion graphic entrance
Motion graphic animation
Motion graphic exit
Transition
Relevant sound effect
For example:
If the speaker begins discussing a website at 00:12.500, the relevant website visual should appear at the appropriate point around that spoken moment, not several seconds earlier or later.
Do not animate graphics based only on approximate scene durations.
Central Timing Data
Create one centralized timing data file:
src/data/speechTiming.json
It should contain, where applicable:
Word start timestamps
Word end timestamps
Phrase boundaries
Subtitle text
Highlight keywords
Related scene IDs
Composition mode
Motion graphic start and end times
Visual action timestamps
Transition timing
SFX timing
All video components must use this central timing data.
Avoid independently hardcoding timestamps throughout multiple components.
At 60 FPS, one frame is approximately 16.67 milliseconds. Use frame-accurate timing wherever possible.
Final Synchronization Verification
Inspect frames immediately before, at, and after important spoken word onsets and offsets.
Check:
Subtitle does not appear before speech.
Subtitle does not remain after speech.
Motion graphics do not appear before the relevant topic.
Visuals do not arrive after the speaker has finished discussing the topic.
No duplicated or missing subtitle phrases.
No audio drift.
No synchronization errors after composition transitions.
Watch the complete preview with audio before delivery.
Do not claim perfect synchronization unless the rendered video has actually been checked.

8. MAIN TALKING-HEAD VIDEO
The original speaker must remain an important part of the video.
Use the Main Video to preserve:
Natural facial expressions
Eye contact
Hand gestures
Body movement
Speaking expressions
Original visual identity
When using 50/50 composition, position the speaker in the lower half.
When using full-screen face composition, reframe carefully to keep the face and important gestures visible.
Do not replace the speaker with an AI avatar.
Do not generate a new face.
Do not distort the original footage.

9. AVATAR PLACEMENT
Use the supplied PNG avatar throughout the entire video.
Requirements:
Preserve the original PNG.
Preserve transparency.
Preserve aspect ratio.
Do not redraw or redesign the avatar.
Keep its position consistent.
Keep it visible from the first frame to the last frame.
Display it above the background and scene graphics.
Keep it clear of subtitles and important visual content.
Suggested initial position on a 2160 × 3840 canvas:
X: 150 px
Y: 180 px
Width: 280 px
Height: Automatic, maintaining aspect ratio.
A subtle 8–12 frame fade-in is acceptable.
Do not use bouncing, spinning, pulsing, or repeated animations.
The avatar is a secondary brand identity element, not the main visual focus.

10. SOUND EFFECTS AND TRANSITIONS
Use subtle, professional sound effects only where they improve the visual storytelling.
Examples:
Soft UI interaction sounds
Subtle clicks
Smooth whooshes
Light transition impacts
Data visualization sounds
Appropriate interface feedback
Rules:
SFX must align with the visual event.
Do not overpower the narration.
Avoid excessive whooshes and impacts.
Avoid repetitive sound effects.
Do not use copyrighted music or sounds without appropriate rights.
Do not add background music unless it is supplied or separately approved.
Transitions should follow the Reference Video's visual language.
Use smooth and intentional transitions rather than unnecessary effects.

11. COMPLETE VIDEO ANALYSIS BEFORE EDITING
Before building the Remotion project, analyze all five supplied files.
Do not immediately start coding without understanding the content.
Step 1 — Analyze Audio
Determine exact narration duration.
Identify speech and silence.
Identify phrase boundaries.
Detect natural pauses.
Establish the master timeline.
Step 2 — Analyze SRT
Extract every subtitle.
Verify text against the narration.
Check timestamps.
Identify timing discrepancies.
Preserve original wording.
Step 3 — Analyze Main Video
Identify speaker position.
Check framing.
Observe facial expressions.
Identify important gestures.
Determine the appropriate crop for each composition.
Step 4 — Analyze Reference Video
Study motion graphics.
Study transitions.
Study typography.
Study colors.
Study visual storytelling.
Establish the design system.
Step 5 — Analyze Avatar
Inspect its dimensions.
Preserve transparency.
Determine safe placement.
Step 6 — Build a Scene-by-Scene Editing Plan
Before implementing the video, create a detailed timeline.
For every scene, specify:
Start timestamp
End timestamp
Exact narration
Corresponding subtitle
Composition mode:
50/50 Split-Screen
100% Full-Screen Face
100% Full-Screen Motion Graphics
Motion graphics description
Animation behavior
Transition
Sound effect, if required
Reason for selecting that composition
The scene plan must cover the entire narration from beginning to end.
Do not leave unexplained gaps.

12. REMOTION PROJECT ARCHITECTURE
Build a complete and editable Remotion project.
Use reusable React components.
Suggested components:
MainVideo
MotionGraphics
Subtitle
Avatar
Transitions
Audio
SFX
SplitScreenLayout
CompositionModeController
Suggested project structure:
project/
│
├── public/
│   ├── audio/
│   ├── video/
│   ├── images/
│   ├── fonts/
│   └── sfx/
│
├── src/
│   ├── components/
│   │   ├── MainVideo.jsx
│   │   ├── MotionGraphics.jsx
│   │   ├── Subtitle.jsx
│   │   ├── Avatar.jsx
│   │   ├── Transitions.jsx
│   │   └── SplitScreenLayout.jsx
│   │
│   ├── scenes/
│   ├── data/
│   │   └── speechTiming.json
│   ├── theme/
│   ├── Root.jsx
│   └── index.jsx
│
├── package.json
├── remotion.config.ts
├── README.md
└── render scripts
Requirements:
Use reusable components.
Keep scene data separate from component logic.
Use the centralized timing file.
Keep all assets properly organized.
Pin compatible dependencies.
Ensure the project opens in Remotion Studio.
Ensure preview and rendering commands work.
Do not leave placeholder scenes or missing assets.
Do not include node_modules in the ZIP.

13. DELIVERY INSTRUCTIONS (apply to this project)
Deliver in two phases. Do not render the final 4K video until I write exactly:
"Render the final video."
PHASE 1: PREVIEW + PROJECT
Send these as separate files in the chat:
1. Preview MP4: 1080×1920, 60 fps, H.264, yuv420p (bt709), AAC 320 kbps,
   with the original narration audio. It must be a real full render, not stills.
2. One complete project ZIP (details below).
3. Synced subtitle file (.srt), with the original wording kept exactly.
4. Central timing file (speechTiming.json) with phrase/word timings, scenes,
   layout modes, cue frames, transitions and SFX frames.
5. Scene-by-scene plan (.md): start/end, exact narration, layout mode,
   graphics, cue timings, transition/SFX, and the reason for each mode choice.
6. Subtitle sync report (.md): original vs corrected timestamps per line,
   the method used, and a confidence level for each line break.
7. Motion graphics sync report (.md): every visual cue → frame → time →
   the spoken word that triggers it.

PROJECT ZIP REQUIREMENTS (I use Windows 10/11 and I am not a developer):
- One ZIP that works on its own. Leave out node_modules and render outputs.
- Include all assets: audio, a 1080p proxy of the main video, avatar, fonts, SFX.
  If the original 4K video is too large to include, say so clearly and tell me
  in START_HERE exactly which file to copy and into which folder.
- Include double-click .bat files at the top level, so I can run everything
  without typing:
    1_INSTALL.bat           (checks Node.js; if missing, tells me where to get it; then runs npm ci)
    2_OPEN_STUDIO.bat       (runs npm run studio: opens Remotion Studio for preview/editing)
    3_RENDER_PREVIEW.bat    (runs npm run preview: 1080×1920 60 fps preview)
    4_RENDER_FINAL_4K.bat   (runs npm run render:4k: native 2160×3840 60 fps, using the original 4K video)
  Each .bat must show clear progress messages, pause at the end so I can read
  any errors, and say where the output file was saved.
- package.json must contain these exact scripts: "studio", "preview", "render:4k".
- Include START_HERE.txt in simple Bangla (English terms are fine): what to install,
  which .bat to double-click in what order, where the output appears, how long
  a render roughly takes, and what to do if something fails.
- Also include a README.md for technical details (folder structure, where to
  change timing, scenes, colors and text).
- Pin dependency versions. Before delivering, test that the project actually
  renders from the packaged files.

VERIFICATION BEFORE DELIVERY (report the results honestly):
- Check the narration audio in the rendered MP4 against the original MP3:
  offset, gain and no duplicate track.
- Extract frames around every subtitle start/end and every layout change,
  and look at them. Check for early or late subtitles, missing or duplicated lines,
  overlapping or cut-off text, and badly cropped faces.
- Review a contact sheet of the whole video.
- If anything could not be done the ideal way (for example, no speech-recognition
  model available), say so plainly, explain what was done instead,
  and list the exact spots I should check myself.
- Do not claim perfect sync unless the rendered video was actually checked.

FINAL MESSAGE FORMAT:
- Short summary in Bangla: what was made, layout choices, what was verified.
- Clear list of anything uncertain or illustrative that I should review.
- Always list the run commands at the end of the message in exactly this format:
    npm ci
    npm run studio      # edit in Remotion Studio
    npm run preview     # 1080×1920 60fps render
    npm run render:4k   # native 2160×3840 60fps
  and say which .bat file does the same thing for each command.
- End with: "When you're happy with the preview, write 'Render the final video.'"

PHASE 2: FINAL RENDER (only after my exact trigger phrase)
- Render native 2160×3840, true 60 fps, H.264 yuv420p, AAC 320 kbps.
  Do not upscale from 1080p.
- Check the final file (resolution, fps, duration, audio sync) and send:
  the final MP4, the latest complete project ZIP (same .bat + START_HERE setup),
  the latest SRT, the latest timing JSON and updated sync reports.
- Use the same FINAL MESSAGE FORMAT, including the run commands.

14. FINAL QUALITY CONTROL CHECKLIST
Before delivering Phase 1, verify:
All five supplied files are correctly identified.
Original MP3 is the master audio source.
Main Video and MP3 are correctly aligned.
Original subtitle wording is preserved.
Subtitle timestamps are checked against the MP3.
Voice and subtitle synchronization is verified.
Motion graphics match the narration.
Motion graphics follow the Reference Video's visual style.
Default layout uses strict 50/50 split-screen.
Full-screen face is used at appropriate moments.
Full-screen motion graphics are used for complex explanations.
Composition changes are intentional.
Avatar is visible consistently.
Audio is not duplicated.
SFX do not overpower the voice.
Preview renders without errors.
Remotion Studio opens successfully.
All assets are included.
ZIP excludes node_modules.
No missing components or placeholder scenes.
Preview MP4 is checked from beginning to end.

FINAL INSTRUCTION
Work as a professional video production team, not as a basic automated video editor.
The final video should have:
Professional talking-head presentation.
Reference-inspired custom motion graphics.
Intelligent dynamic composition.
Accurate voice and subtitle synchronization.
Narration-driven visual storytelling.
Consistent branding.
Smooth transitions.
Clean typography.
High-quality 4K production capability.
Most important priorities, in order:
Accurate original voice preservation.
Exact subtitle wording and synchronization.
Motion graphics synchronized with narration.
Intelligent use of 50/50, full-screen face, and full-screen motion graphics.
Reference-inspired professional visual quality.
Complete, editable, error-free Remotion project.
First analyze the files and prepare the complete scene-by-scene plan. Then build and render the preview-ready project.
Do not render the final 4K video until I explicitly say: "Render the final video."

