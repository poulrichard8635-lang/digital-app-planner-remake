r=lambda f:open(f,encoding='utf-8').read()
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Daybloom Life Planner</title>
<meta name="claude:search" content="An all-in-one life planner web app: day schedule, tasks, goals, money, habits, mood check-ins and people reminders. Soft pastel layout with light and dark modes. A digital planner for busy or easily distracted minds.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
{r('style.css')}</style></head><body>
<header><div class="top"><button class="logo" data-act="go" data-a="home">daybloom</button><nav class="main" id="main-nav" aria-label="Areas"></nav>
<button data-act="search" aria-label="Search">⌕</button><button class="pri hide" data-act="capture">+ Capture</button><button class="hide" data-act="help" aria-label="Help">?</button><button data-act="settings" aria-label="Settings">⚙</button></div></header>
<div class="subs" id="subs"></div>
<main id="app"></main>
<div class="tabbar"><button data-act="go" data-a="home">⌂<br>Home</button><button data-act="go" data-a="plan">▤<br>Plan</button><button class="pri" data-act="capture" aria-label="Capture">+</button><button data-act="checkin">☺<br>Check in</button><button data-act="more">▦<br>More</button></div>
<dialog id="dlg"></dialog>
<div id="toast" role="status" style="display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:96px;background:var(--btn);color:var(--btnink);padding:10px 18px;border-radius:99px;z-index:50;width:max-content;max-width:90vw"></div>
<script>
{r('app.js')}{r('pages.js')}ACT_MORE
{r('main.js')}</script></body></html>'''
html=html.replace('ACT_MORE\n','')
open('index.html','w',encoding='utf-8').write(html)
