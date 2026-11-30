# ParallelPitchTV — движок анимации

Движок для «What if…?» шортсов канала [ParallelPitchTV](https://www.youtube.com/@ParallelPitchTV).
Всё рисуется кодом, без AI-генерации: Remotion (React → видео), 2.5D-риг персонажей в SVG и
3D-стадионы с пролётами камеры. Ролик описывается одним TypeScript-файлом со списком шотов,
движок рендерит готовый MP4 1080×1920 с субтитрами.

Примеры (рендер: `out/*.mp4`):
- `RonaldoBarca2003` — «What if Ronaldo signed for Barça, not United?» (макросы + 3D)
- `MessiStays2021` — «What if Messi never left Barça?» (макросы + 3D + тактика)
- `MessiSpain` — «What if Messi played for Spain?» (всё вручную, 2D)
- `FlyoverReel` — шоурил пролётов: reveal, spiral, skim, dolly zoom, swoop, dive, orbit, rise, crane
- `RunReel` — шоурил камер забега: за спиной, сбоку, спереди, у бутс, облёт, сверху, из-за ворот

---

## 1. Установка (один раз)

Нужны **Node.js 20+** и **ffmpeg** (для contact sheet).

```powershell
git clone https://github.com/seidoraz/parallel-pitch-tv.git
cd parallel-pitch-tv
npm install
```

Проверка, что всё работает:

```powershell
npx remotion render src/index.ts RonaldoBarca2003 out/test.mp4
```

Живой предпросмотр в браузере (все эпизоды, листы персонажей, тест стадионов):

```powershell
npm run studio
```

## 2. Подключение как скилла Claude

Скилл лежит в `.claude/skills/parallel-pitch/` (`SKILL.md` — порядок работы, `reference.md` —
полный справочник). Есть два варианта.

**A. Работать прямо в этой папке (проще всего).** Открой папку репозитория в Claude Code
(десктоп → Code, или `claude` в терминале). Скилл подхватится сам, потому что лежит внутри проекта.

**B. Сделать скилл доступным в любом проекте.** Скопируй папку скилла в личные скиллы:

```powershell
Copy-Item -Recurse .claude\skills\parallel-pitch $env:USERPROFILE\.claude\skills\
```

Но команды скилла запускаются в папке репозитория, поэтому в чате всё равно нужно работать
из неё (или сказать Claude, где лежит репозиторий).

**Как просить.** Достаточно одной фразы, например:

> Сделай шортс по плану: «What if Haaland joined Real Madrid (2022)». Главный — Haaland 2022,
> второстепенные — Ancelotti, Benzema, Vinícius, Modrić. Стадион — Бернабеу 2022, ночь.

Claude по скиллу:
1. напишет сценарий и список шотов и покажет тебе;
2. соберёт эпизод из макросов;
3. прогонит QA и contact sheet и исправит найденное;
4. отрендерит MP4 в `out/`.

## 3. Конвейер одного ролика (вручную или через Claude)

```powershell
npx tsc --noEmit
```
```powershell
node scripts/qa.mjs HaalandReal2022
```
```powershell
node scripts/contact-sheet.mjs HaalandReal2022 --per-shot 1 --scale 0.25
```
```powershell
npx remotion render src/index.ts HaalandReal2022 out/HaalandReal2022.mp4
```

- **QA** (`qa.mjs`, несколько секунд, без рендера) ловит: плашки и субтитры поверх лиц
  (ошибка), обрезанные лица, наложение голов, одинаковые планы подряд, слишком быструю речь.
- **Contact sheet** — сетка кадров по одному из каждого шота (`out/<Id>-sheet.jpg`).
  По ней быстро видно, всё ли в порядке.

## 4. Как устроен эпизод

```ts
import {flyover, contractSigning, goalSequence, rivalReaction, trophyLift, question} from '../engine/macros';
import type {Episode} from '../engine/types';

export const haalandReal: Episode = {
	id: 'HaalandReal2022',
	title: 'What if Haaland joined Real Madrid?',
	shots: [
		flyover({stadium: 'bernabeu2022', time: 'night', title: 'WHAT IF...', say: 'What if Haaland chose Real Madrid?'}),
		...contractSigning({who: 'haaland@2022', kit: 'real2022', witness: 'ancelotti', year: '2022', say: 'Summer 2022. Madrid, not City.', say2: 'The machine arrives.'}),
		rivalReaction({who: 'pep', kit: 'auto', say: 'Pep needs a new plan.'}),
		...goalSequence({scorer: 'haaland@2022', kit: 'real2022', number: 9, stadium: 'bernabeu2022', oppKit: 'barca2021', celebrate: 'kneeSlide', lines: ['El Clásico.', 'Boom.', '', 'Fifty goals by March.']}),
		trophyLift({who: 'haaland@2022', kit: 'real2022', number: 9, mates: [{who: 'vinicius@2022', number: 20}, {who: 'benzema@2022', number: 9}], say: 'Champions again.'}),
		question({who: 'haaland@2022', kit: 'real2022', number: 9, say: 'Better than at City? Comment below.'}),
	],
};
```

После этого эпизод нужно добавить в `src/episodes/index.ts`.

## 5. Что есть в движке

**Персонажи (~90).** Главные герои твоего плана с эпохами (`messi@2009/2021/2022`,
`ronaldo@2003/2009`, `haaland@2020/2022`, `mbappe@2017`, `ibra@2000`…), 12 тренеров
(Фергюсон в пальто и с жвачкой, Клопп в кепке и очках, Анчелотти с поднятой бровью…),
28 второстепенных игроков и массовка (игроки, вратарь, судьи, журналисты, агент, президент).
У каждого своя Face DNA, которую движок автоматически утрирует в шарж.

**Риг 2.5D.** Фас, 3/4, профиль и спина из одного персонажа. 40+ поз, в том числе бег,
дриблинг, удар с замахом, удар головой, ножницы, подкат, сейв, проскальзывание на коленях,
«самолёт», «тсс», рукопожатие, объятие, подпись контракта. 26 эмоций, 8 форм кистей,
анимация «на двойках», шлейф на резких действиях, шаг синхронизирован со скоростью.

**3D-стадионы.** Олд Траффорд, Камп Ноу, Бернабеу (старый и 2022), Энфилд, Сигнал Идуна,
Хайбери, Стад де Франс, Соккер Сити, Лусаил. Время суток: день, закат, ночь. Есть тени
от крыш, надписи на креслах, лестничные проходы, город вокруг, облака, птицы, блик солнца,
ночью лучи прожекторов. 13 движений камеры с покачиванием дрона и креном на виражах:
орбита, спираль, «выныривание» из-за крыши, бреющий полёт, вираж, dolly zoom, взлёт, пике,
кран, пролёт, вид сверху, слежение, свои ключевые точки. В режиме `auto` пролёт выбирается
по сиду, поэтому каждый ролик получает свой полёт.

**Формы** по эпохам (Sporting 2003, United 2003, Barça 2009, Spain 2010 и др.), вратарские,
костюмы и пальто тренеров. Только цвета и узоры, без эмблем.

**2D-сцены и эффекты.** Стадион, размытый фон для крупных планов, туннель, раздевалка,
пресс-конференция, студия. Конфетти, speed lines, вспышки, кадры удара, цветокор, зерно;
плашки: заголовок, год, статистика, табло, газета, «VS».

Полный справочник: `.claude/skills/parallel-pitch/reference.md`.
Roadmap и статус: `ROADMAP.md`.
