// Candy Confetti — the Dailies feature's own look: a warm pink surface with
// tangerine and mint confetti drifting through it, deliberately unlike the
// parchment the astrology readings wear.
//
// It is kept in one place so the birth-details scroll and the "What this is"
// popup are the same theme rather than two copies of it.

export const CANDY = {
  pink: "#ff5a8a",
  orange: "#ff8a3d",
  mint: "#6fe3b4",
  ink: "#55263c",
  label: "#74334e",
  mute: "#89546a",
  heading: "#a9295a",
};

export const CANDY_SURFACE = {
  border: "2px solid #ff8bab",
  background: "radial-gradient(ellipse at 15% 0%, #fff7fa 0, #fff1f6 48%, #ffe4ed 100%)",
  boxShadow: "0 12px 34px rgba(203,53,104,.19), inset 0 1px 0 #fff",
};

export const CANDY_STRIP = `linear-gradient(90deg, ${CANDY.orange}, ${CANDY.pink} 50%, ${CANDY.mint})`;

// Every hover, active, focus and motion the confetti theme is built on, scoped
// under .dailies-candy so nothing outside the Dailies surface is touched.
export const CANDY_CSS = `
.dailies-candy .candy-input{box-sizing:border-box;display:block;width:100%;max-width:100%;min-width:0;height:50px;padding:0 14px;border:1.5px solid #f3a3ba;border-radius:14px;background:#fff;color:#55263c;font:500 16px system-ui,sans-serif;box-shadow:inset 0 2px 4px #a93b5810;transition:border-color .18s,box-shadow .18s}
/* iOS draws a date or time field at its own intrinsic size: taller than the
   fields around it, in its own centred type, and wider than the card it sits
   in, so the date of birth ran off the right edge of the scroll and could be
   dragged sideways. The native widget is switched off, so the field obeys the
   same box as every other one; the picker still opens on tap. */
.dailies-candy input[type="date"],.dailies-candy input[type="time"]{-webkit-appearance:none;appearance:none;box-sizing:border-box;width:100%;max-width:100%;min-width:0;text-align:left;font-family:system-ui,sans-serif;line-height:normal}
.dailies-candy input[type="date"]::-webkit-date-and-time-value,.dailies-candy input[type="time"]::-webkit-date-and-time-value{text-align:left;margin:0}
.dailies-candy input[type="date"]::-webkit-calendar-picker-indicator,.dailies-candy input[type="time"]::-webkit-calendar-picker-indicator{margin-left:auto;opacity:.45}
.dailies-candy .candy-input::placeholder{color:#b98b9c}
.dailies-candy .candy-input:focus-visible{border-color:#ff5a8a;box-shadow:0 0 0 3px #ff5a8a24;outline:3px solid #6fe3b4;outline-offset:3px}
.dailies-candy .candy-unknown{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid #f1a0b8;border-radius:12px;background:#fff8fa;color:#97506a;font:italic 12px Georgia,serif;cursor:pointer;transition:background .18s,transform .18s}
.dailies-candy .candy-unknown:hover{background:#ffe0ea}
.dailies-candy .candy-unknown:active{transform:scale(.97)}
.dailies-candy .candy-unknown:focus-visible{outline:3px solid #6fe3b4;outline-offset:3px}
.dailies-candy .candy-chip{display:flex;align-items:center;gap:7px;padding:8px 13px;border:1px solid #f5a2bb;border-radius:999px;background:#fff;color:#55263c;font:800 12px system-ui,sans-serif;cursor:pointer;transition:background .18s,box-shadow .18s,transform .18s}
.dailies-candy .candy-chip:hover{background:#ffe0ea;box-shadow:0 3px 10px #e86d9450}
.dailies-candy .candy-chip:active{transform:scale(.97)}
.dailies-candy .candy-chip:focus-visible{outline:3px solid #6fe3b4;outline-offset:3px}
.dailies-candy .candy-location-list{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid #f5bdd0;border-radius:14px;background:#fff9fb;-webkit-overflow-scrolling:touch}
.dailies-candy .candy-rule{height:1px;margin:20px 0 18px;background:linear-gradient(90deg,transparent,#ff8a3d99 25%,#ff5a8a99 50%,#6fe3b499 75%,transparent)}
.dailies-candy .candy-btn{display:flex;align-items:center;justify-content:center;gap:9px;min-height:54px;padding:0 26px;border:2px solid #c83c69;border-radius:999px;background:linear-gradient(135deg,#ff8a3d,#ff5a8a 73%);color:#fff;font:800 15px system-ui,sans-serif;letter-spacing:.025em;box-shadow:inset 0 2px 0 #ffffff70,0 5px 12px #d74d7850;cursor:pointer;transition:box-shadow .18s,filter .18s,transform .18s}
.dailies-candy .candy-btn:hover{filter:saturate(1.12);box-shadow:inset 0 2px 0 #ffffff70,0 7px 16px #d74d7860}
.dailies-candy .candy-btn:active{transform:scale(.97)}
.dailies-candy .candy-btn:focus-visible{outline:3px solid #6fe3b4;outline-offset:3px}
.dailies-candy .candy-btn:disabled{opacity:.45;cursor:not-allowed}
.dailies-candy .candy-btn:disabled:hover{filter:none;box-shadow:inset 0 2px 0 #ffffff70,0 5px 12px #d74d7850}
.dailies-candy .candy-hint{margin:0 0 0 36px;color:#a16e82;font:12px Georgia,serif;line-height:1.5}
.dailies-candy .candy-validation{margin:12px 0 0;text-align:center;color:#89546a;font-size:13px;line-height:1.5}
.dailies-candy .candy-sun{animation:candy-twinkle 3s ease-in-out infinite}
.dailies-candy .candy-deco{position:absolute;z-index:0;pointer-events:none}
.dailies-candy .candy-sprinkle{width:6px;height:19px;border-radius:6px;background:#ff8a3d;animation:candy-drift 4.8s ease-in-out infinite}
.dailies-candy .candy-mint-piece{height:13px;background:#6fe3b4;animation-delay:-1.3s}
.dailies-candy .candy-rose-piece{height:13px;background:#ff5a8a;animation:candy-drift-rose 4.8s ease-in-out infinite;animation-delay:-2.1s}
.dailies-candy .candy-spark{width:8px;height:8px;border-radius:50%;background:#ff8a3d;animation:candy-float 5.4s ease-in-out infinite}
.dailies-candy .candy-spark-mint{background:#6fe3b4;animation-delay:-1.7s}
.dailies-candy .candy-spark-rose{background:#ff5a8a;animation-delay:-2.9s}
@keyframes candy-drift{0%,100%{transform:translateY(0) rotate(35deg)}50%{transform:translateY(9px) rotate(55deg)}}
@keyframes candy-drift-rose{0%,100%{transform:translateY(0) rotate(-55deg)}50%{transform:translateY(9px) rotate(-35deg)}}
@keyframes candy-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes candy-twinkle{0%,100%{transform:rotate(0)}50%{transform:rotate(18deg)}}
/* Wider screens keep the original, tighter sizing. */
@media (min-width:640px){
.dailies-candy .candy-input{height:45px;padding:0 13px;border-radius:13px;font:500 14px system-ui,sans-serif}
.dailies-candy .candy-unknown{min-height:38px;padding:0 12px;font:italic 11px Georgia,serif}
.dailies-candy .candy-rule{margin:26px 0 22px}
.dailies-candy .candy-btn{min-height:46px;padding:13px 30px;font:800 14px system-ui,sans-serif}
.dailies-candy .candy-hint{font-size:11px}
.dailies-candy .candy-validation{font-size:12px}
}
`;