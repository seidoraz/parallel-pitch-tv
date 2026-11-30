import {HAIR2, SKIN2, makeChar, variant} from './base';
import {CAST2} from './cast';
import type {Character} from './types';

/**
 * Full roster for the December plan. Keys: `name` = current look, `name@YEAR` = era look.
 * Likeness levers per entry are commented where they matter.
 */
const C = CAST2;
const M: Record<string, Character> = {};
const add = (c: Character) => (M[c.key] = c);

/* =========================== ERA VARIANTS =========================== */

add(
	variant(C.messi, 'messi@2009', {
		face: {jawW: 0.96, chinW: 1.0, cheekW: 0.96, faceLen: 1.03, bags: 0.15, nasolabial: 0.2, eyeW: 17, eyeH: 11.5},
		hair: {color: HAIR2.mid, length: 80, sides: 10, back: 12, front: 10, top: 12, fade: false, texture: 'wavy', hairline: -72, locks: [{th: -0.3, len: 26, dir: 0.4, w: 18}, {th: 0, len: 28, dir: 0.15, w: 18}, {th: 0.3, len: 24, dir: -0.2, w: 17}]},
		beard: {style: 'stubble', color: '#5a3a22', thick: 1, top: 18, moustache: 0.3},
		body: {build: 0.92, tattoo: undefined},
	}),
);
add(variant(C.messi, 'messi@2021', {beard: {thick: 5, color: '#5e3c24'}, hair: {color: '#5a3a22'}}));
add(variant(C.messi, 'messi@2022', {}));

add(
	variant(C.ronaldo, 'ronaldo@2003', {
		face: {jawW: 1.0, chinW: 1.15, cheekbones: 0.4, braces: true, teethSize: 1.3, smileBase: 0.15, nasolabial: 0.1},
		hair: {color: '#2a1d16', color2: '#a7774a', quiff: 0, top: 16, front: 12, sides: 6, texture: 'curly', fade: false},
		body: {build: 0.94, chest: 0.95, arm: 0.95, neck: 0.95},
	}),
);
add(variant(C.ronaldo, 'ronaldo@2009', {hair: {quiff: 10, quiffDir: 0.2, top: 11, front: 6, sides: 3, texture: 'smooth', part: -0.3}}));

add(variant(C.haaland, 'haaland@2020', {hair: {bun: undefined, length: 78, sides: 10, back: 14, top: 7, front: 6, frame: true, texture: 'wavy', headband: '#1d1d1d'}, beard: {style: 'none'}, face: {chinLen: 10}}));
add(variant(C.haaland, 'haaland@2022', {}));
add(variant(C.mbappe, 'mbappe@2017', {face: {cheekW: 0.95, jawW: 0.9, faceLen: 0.96}, body: {build: 0.96}}));
add(variant(C.mbappe, 'mbappe@2022', {}));
add(variant(C.ibra, 'ibra@2000', {hair: {bun: undefined, length: 34, top: 9, front: 8, sides: 4, back: 6, part: -0.2}, beard: {style: 'none'}, face: {age: 0, nasolabial: 0.25}, body: {build: 1.0}}));
add(variant(C.zidane, 'zidane@1998', {face: {age: 0.15, bags: 0.25}, beard: {style: 'none'}}));
add(variant(C.pep, 'pep@2009', {face: {age: 0.3, bags: 0.3}, beard: {color: '#4a4440'}}));
add(variant(C.benzema, 'benzema@2022', {}));
add(variant(C.modric, 'modric@2022', {}));

/* ============================ MAIN (new) ============================ */

add(
	makeChar('ronaldinho', 'RONALDINHO', {
		face: {
			skin: '#8a5a3a',
			craniumW: 0.98,
			cheekW: 0.95,
			jawW: 0.88,
			chinW: 0.9,
			chinLen: 8,
			faceLen: 1.08,
			eyeW: 16.5,
			eyeH: 10.5,
			eyeTilt: 1.5,
			hooded: 0.25,
			browW: 6,
			browArch: 4,
			noseLen: 33,
			noseW: 1.35,
			noseProj: 20,
			noseTip: 1.3,
			mouthW: 1.35,
			teethSize: 1.75, // the most famous smile in football
			smileBase: 0.45,
			lipUpper: 0.7,
			lipLower: 0.7,
			earSize: 1.05,
			nasolabial: 0.35,
		},
		hair: {color: HAIR2.black, hairline: -74, recede: 0.1, top: 22, front: 14, sides: 20, back: 24, length: 96, texture: 'curly', headband: '#f2f2f2'},
		beard: {style: 'goatee', color: HAIR2.black, thick: 2, top: 30, moustache: 0.45},
		body: {height: 1.0, build: 0.96, arm: 0.95},
	}),
);

add(
	makeChar('r9', 'RONALDO', {
		face: {
			skin: '#b88358',
			craniumW: 1.04,
			cheekW: 1.06,
			jawW: 0.98,
			chinW: 1.0,
			faceLen: 0.98,
			eyeW: 17,
			eyeH: 11.5,
			hooded: 0.35,
			browW: 7,
			browArch: 3,
			noseLen: 34,
			noseW: 1.3,
			noseProj: 21,
			noseTip: 1.25,
			mouthW: 1.2,
			teethSize: 1.6, // buck teeth with a gap
			gap: 2.4,
			smileBase: 0.2,
			lipLower: 0.7,
			earSize: 1.12,
			earOut: 1.3,
		},
		hair: {style: 'buzz', color: HAIR2.black, hairline: -80, recede: 0.2, top: 1, front: 1, sides: 1, back: 1, length: 34, texture: 'tight'},
		beard: {style: 'none', color: HAIR2.black},
		body: {height: 1.02, build: 1.06, leg: 1.08},
	}),
);

add(
	makeChar('lewandowski', 'LEWANDOWSKI', {
		face: {skin: SKIN2.light, craniumW: 0.98, cheekW: 0.95, jawW: 1.05, chinW: 1.12, chinLen: 8, chinFwd: 0.6, faceLen: 1.08, eyeW: 16.5, eyeH: 10.5, eyeTilt: -0.5, hooded: 0.4, eyeColor: '#5b6f86', browW: 6.5, browArch: 2, browAngle: -3, noseLen: 36, noseW: 0.95, noseProj: 24, mouthW: 0.98, lipUpper: 0.3, cheekbones: 0.6},
		hair: {color: HAIR2.light, hairline: -74, recede: 0.35, top: 10, front: 8, sides: 3, back: 5, length: 34, texture: 'spiky', fade: true},
		beard: {style: 'none'},
		body: {height: 1.06, build: 1.02},
	}),
);
add(variant(M.lewandowski, 'lewandowski@2010', {hair: {top: 12, texture: 'spiky'}, face: {cheekbones: 0.4}}));

add(
	makeChar('robben', 'ROBBEN', {
		face: {skin: SKIN2.pale, craniumW: 1.0, cheekW: 0.92, jawW: 0.88, chinW: 0.95, chinLen: 8, faceLen: 1.1, eyeW: 16, eyeH: 10.5, eyeTilt: -1.5, hooded: 0.5, eyeColor: '#6a7f8f', browW: 5, browArch: 2, browAngle: 5, noseLen: 38, noseW: 1.0, noseProj: 27, noseHook: 0.3, mouthW: 0.95, lipUpper: 0.25, cheekbones: 0.6, nasolabial: 0.5, age: 0.2, earSize: 1.12, earOut: 1.3},
		hair: {style: 'bald', color: '#b9a68a', hairline: -80, recede: 1, top: 0, front: 0, sides: 0, back: 0, length: 0, texture: 'smooth'},
		beard: {style: 'none'},
		body: {height: 0.98, build: 0.92},
	}),
);

add(
	makeChar('gerrard', 'GERRARD', {
		face: {skin: SKIN2.light, craniumW: 0.98, cheekW: 0.92, jawW: 1.02, chinW: 1.0, chinLen: 6, faceLen: 1.06, eyeW: 15.5, eyeH: 10, hooded: 0.55, eyeColor: '#4e5f6e', browW: 6.5, browArch: 1.5, browAngle: -4, noseLen: 37, noseW: 1.0, noseProj: 25, mouthW: 1.0, lipUpper: 0.25, lipLower: 0.35, cheekbones: 0.6, nasolabial: 0.4, earSize: 1.2, earOut: 1.6},
		hair: {color: HAIR2.mid, hairline: -72, recede: 0.35, top: 6, front: 5, sides: 2, back: 3, length: 34, texture: 'tight', fade: true},
		beard: {style: 'none'},
		body: {height: 1.02, build: 1.02},
	}),
);

add(
	makeChar('kolomuani', 'KOLO MUANI', {
		face: {skin: SKIN2.dark, craniumW: 1.0, cheekW: 0.96, jawW: 0.94, chinW: 0.95, chinLen: 6, faceLen: 1.06, eyeW: 17.5, eyeH: 11.5, hooded: 0.3, browW: 6.5, browArch: 3, noseLen: 34, noseW: 1.3, noseProj: 20, noseTip: 1.25, mouthW: 1.1, lipUpper: 0.7, lipLower: 0.8, teethSize: 1.15},
		hair: {color: HAIR2.black, hairline: -76, recede: 0.15, top: 9, front: 6, sides: 1, back: 2, length: 34, texture: 'tight', fade: true},
		beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 30, moustache: 0.5},
		body: {height: 1.06, build: 0.98, leg: 1.06},
	}),
);

add(
	makeChar('emimartinez', 'DIBU', {
		face: {skin: SKIN2.fair, craniumW: 0.98, cheekW: 0.96, jawW: 1.05, chinW: 1.05, chinLen: 6, faceLen: 1.05, eyeW: 16, eyeH: 10.5, hooded: 0.45, browW: 7.5, browArch: 2, browAngle: -4, noseLen: 36, noseW: 1.05, noseProj: 24, mouthW: 1.05, cheekbones: 0.45},
		hair: {color: HAIR2.dark, hairline: -74, recede: 0.3, top: 12, front: 9, sides: 1, back: 3, length: 34, texture: 'smooth', fade: true, quiff: 8, quiffDir: 0.4},
		beard: {style: 'short', color: HAIR2.dark, thick: 3, top: 14, moustache: 0.6},
		body: {height: 1.1, build: 1.08},
	}),
);

add(
	makeChar('beckham', 'BECKHAM', {
		face: {skin: SKIN2.light, craniumW: 0.98, cheekW: 0.95, jawW: 1.02, chinW: 1.05, chinLen: 4, faceLen: 1.02, eyeW: 16.5, eyeH: 10.5, eyeTilt: 0.5, hooded: 0.35, eyeColor: '#5d7d8a', browW: 6, browArch: 3.5, noseLen: 35, noseW: 0.95, noseProj: 23, mouthW: 1.0, lipUpper: 0.45, lipLower: 0.55, smileBase: 0.12, cheekbones: 0.6},
		hair: {color: HAIR2.dirty, color2: HAIR2.blond, hairline: -76, recede: 0.2, top: 8, front: 6, sides: 1, back: 2, length: 34, texture: 'spiky', fade: true, quiff: 18, quiffDir: 0},
		beard: {style: 'stubble', color: HAIR2.light, thick: 1, top: 14, moustache: 0.3},
		body: {height: 1.02, build: 1.0},
	}),
);
add(variant(M.beckham, 'beckham@2003', {}));

/* ============================== COACHES ============================== */

add(
	makeChar('ferguson', 'SIR ALEX', {
		face: {skin: '#efbfa2', craniumW: 1.02, cheekW: 1.08, jawW: 1.06, chinW: 1.05, faceLen: 1.02, eyeW: 14.5, eyeH: 9.5, hooded: 0.6, eyeColor: '#6b7a86', browW: 5, browArch: 2, browAngle: -4, noseLen: 36, noseW: 1.2, noseProj: 24, noseTip: 1.25, mouthW: 0.95, lipUpper: 0.2, lipLower: 0.3, cheekbones: 0.2, nasolabial: 0.8, age: 0.85, bags: 0.8, flush: 0.75, earSize: 1.15},
		hair: {color: HAIR2.white, hairline: -78, recede: 0.55, top: 4, front: 3, sides: 2, back: 3, length: 34, texture: 'tight'},
		beard: {style: 'none'},
		body: {height: 1.0, build: 1.05, chest: 1.1},
		acc: {chew: true, outfit: 'coatBlack'},
	}),
);
add(variant(M.ferguson, 'ferguson@2003', {}));

add(
	makeChar('rijkaard', 'RIJKAARD', {
		face: {skin: SKIN2.brown, craniumW: 1.0, cheekW: 0.98, jawW: 1.0, chinW: 1.0, faceLen: 1.04, eyeW: 15.5, eyeH: 10.5, hooded: 0.45, browW: 6, noseLen: 35, noseW: 1.25, noseProj: 22, mouthW: 1.05, lipUpper: 0.6, lipLower: 0.7, nasolabial: 0.4, age: 0.35},
		hair: {color: '#4a4440', color2: '#8c8680', hairline: -78, recede: 0.4, top: 3, front: 2, sides: 2, back: 3, length: 34, texture: 'tight'},
		beard: {style: 'none'},
		body: {height: 1.08, build: 1.04},
		acc: {outfit: 'suitNavy'},
	}),
);
add(
	makeChar('koeman', 'KOEMAN', {
		face: {skin: SKIN2.pale, craniumW: 1.05, cheekW: 1.08, jawW: 1.02, chinW: 1.0, faceLen: 0.98, eyeW: 15, eyeH: 10, hooded: 0.45, eyeColor: '#6a7f8f', browW: 4.5, noseLen: 34, noseW: 1.15, noseProj: 22, mouthW: 0.98, lipUpper: 0.2, nasolabial: 0.5, age: 0.55, bags: 0.5, flush: 0.35},
		hair: {color: '#d8d2c2', hairline: -80, recede: 0.6, top: 5, front: 4, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.4},
		beard: {style: 'none'},
		body: {height: 1.0, build: 1.06, chest: 1.1},
		acc: {outfit: 'suitNavy'},
	}),
);
add(
	makeChar('laporta', 'LAPORTA', {
		face: {skin: SKIN2.fair, craniumW: 1.04, cheekW: 1.08, jawW: 1.08, chinW: 1.1, faceLen: 1.0, eyeW: 15.5, eyeH: 10, hooded: 0.4, browW: 7, browArch: 3, noseLen: 34, noseW: 1.15, noseProj: 23, mouthW: 1.15, smileBase: 0.25, teethSize: 1.1, nasolabial: 0.55, age: 0.45},
		hair: {color: '#4a4744', color2: '#8c8680', hairline: -80, recede: 0.45, top: 7, front: 5, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.3},
		beard: {style: 'none'},
		body: {height: 1.08, build: 1.12, chest: 1.15},
		acc: {outfit: 'suitTie'},
	}),
);
add(
	makeChar('pellegrini', 'PELLEGRINI', {
		face: {skin: SKIN2.light, craniumW: 1.0, cheekW: 0.95, jawW: 0.98, chinW: 1.0, chinLen: 6, faceLen: 1.06, eyeW: 15, eyeH: 9.5, hooded: 0.6, browW: 6, noseLen: 38, noseW: 1.05, noseProj: 27, noseHook: 0.4, mouthW: 0.95, lipUpper: 0.2, nasolabial: 0.6, age: 0.65, bags: 0.6},
		hair: {color: '#e2ded6', hairline: -78, recede: 0.3, top: 9, front: 7, sides: 4, back: 5, length: 34, texture: 'smooth', part: -0.5},
		beard: {style: 'none'},
		body: {height: 1.06, build: 1.0},
		acc: {outfit: 'suitTie'},
	}),
);
add(
	makeChar('allardyce', 'BIG SAM', {
		face: {skin: '#efbfa2', craniumW: 1.06, cheekW: 1.12, jawW: 1.15, chinW: 1.15, chinLen: 8, faceLen: 1.04, eyeW: 14.5, eyeH: 9.5, hooded: 0.6, browW: 5, noseLen: 36, noseW: 1.25, noseProj: 24, noseTip: 1.3, mouthW: 1.0, lipUpper: 0.2, nasolabial: 0.7, age: 0.6, bags: 0.6, flush: 0.5},
		hair: {color: '#b5b1a8', hairline: -82, recede: 0.6, top: 3, front: 2, sides: 2, back: 3, length: 34, texture: 'tight'},
		beard: {style: 'none'},
		body: {height: 1.08, build: 1.18, chest: 1.22, neck: 1.2},
		acc: {outfit: 'coatBlack'},
	}),
);
add(
	makeChar('klopp', 'KLOPP', {
		face: {skin: SKIN2.fair, craniumW: 1.0, cheekW: 0.98, jawW: 1.05, chinW: 1.05, chinLen: 6, faceLen: 1.06, eyeW: 15.5, eyeH: 10, hooded: 0.35, eyeColor: '#5d7d8a', browW: 6, browArch: 4, noseLen: 36, noseW: 1.1, noseProj: 24, mouthW: 1.25, teethSize: 1.35, smileBase: 0.3, nasolabial: 0.6, age: 0.4},
		hair: {color: '#c9a66a', hairline: -78, recede: 0.45, top: 6, front: 4, sides: 4, back: 5, length: 34, texture: 'smooth'},
		beard: {style: 'short', color: '#a88d62', thick: 3, top: 12, moustache: 0.6},
		body: {height: 1.12, build: 1.08},
		acc: {glasses: {style: 'rect', color: '#1b1b1f'}, cap: {color: '#1b1b1f'}, outfit: 'jacketBlack'},
	}),
);
add(
	makeChar('solskjaer', 'SOLSKJÆR', {
		face: {skin: SKIN2.light, craniumW: 1.02, cheekW: 1.04, jawW: 0.95, chinW: 0.95, faceLen: 0.96, eyeW: 17, eyeH: 11.5, hooded: 0.2, eyeColor: '#6a8aa8', browW: 5, browArch: 4, noseLen: 32, noseW: 1.0, noseProj: 21, mouthW: 1.05, smileBase: 0.25, teethSize: 1.05, nasolabial: 0.35, age: 0.2},
		hair: {color: HAIR2.light, hairline: -74, recede: 0.35, top: 6, front: 5, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.3},
		beard: {style: 'none'},
		body: {height: 0.98, build: 0.98},
		acc: {outfit: 'jacketBlack'},
	}),
);
add(
	makeChar('wenger', 'WENGER', {
		face: {skin: SKIN2.light, craniumW: 0.96, cheekW: 0.88, jawW: 0.86, chinW: 0.9, chinLen: 10, faceLen: 1.14, eyeW: 15, eyeH: 10, hooded: 0.55, eyeColor: '#5a6a7a', browW: 4.5, browArch: 3, browAngle: 4, noseLen: 40, noseW: 1.0, noseProj: 29, noseHook: 0.4, mouthW: 0.95, lipUpper: 0.15, lipLower: 0.25, cheekbones: 0.8, nasolabial: 0.6, age: 0.55, bags: 0.5},
		hair: {color: '#9c968e', hairline: -80, recede: 0.55, top: 6, front: 5, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.5},
		beard: {style: 'none'},
		body: {height: 1.12, build: 0.9, chest: 0.9},
		acc: {outfit: 'coatGrey'},
	}),
);
add(
	makeChar('mourinho', 'MOURINHO', {
		face: {skin: '#dcaa84', craniumW: 1.0, cheekW: 0.96, jawW: 1.0, chinW: 1.0, faceLen: 1.03, eyeW: 15.5, eyeH: 10, hooded: 0.5, eyeColor: '#3a2a1c', browW: 7, browArch: 3, browAngle: -5, noseLen: 36, noseW: 1.05, noseProj: 25, mouthW: 0.98, lipUpper: 0.25, smileBase: 0.05, nasolabial: 0.5, age: 0.3},
		hair: {color: '#2c2522', color2: '#6f6862', hairline: -78, recede: 0.35, top: 9, front: 7, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.5},
		beard: {style: 'stubble', color: '#2c2522', thick: 1, top: 12, moustache: 0.4},
		body: {height: 1.02, build: 1.0},
		acc: {outfit: 'coatGrey'},
	}),
);
add(variant(M.mourinho, 'mourinho@2005', {}));
add(
	makeChar('ancelotti', 'ANCELOTTI', {
		face: {skin: SKIN2.fair, craniumW: 1.05, cheekW: 1.1, jawW: 1.08, chinW: 1.08, faceLen: 1.0, eyeW: 15, eyeH: 10, hooded: 0.55, browW: 7, browArch: 4, browAsym: 9, noseLen: 36, noseW: 1.2, noseProj: 24, noseTip: 1.2, mouthW: 0.98, lipUpper: 0.3, nasolabial: 0.6, age: 0.6, bags: 0.6},
		hair: {color: '#a6a19a', hairline: -80, recede: 0.4, top: 7, front: 6, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.4},
		beard: {style: 'stubble', color: '#8c8680', thick: 1, top: 14, moustache: 0.3},
		body: {height: 1.0, build: 1.1, chest: 1.15},
		acc: {chew: true, outfit: 'suitNavy'},
	}),
);

/* ========================= SECONDARY PLAYERS ========================= */

const P = (key: string, name: string, o: Parameters<typeof makeChar>[2]) => add(makeChar(key, name, o));

P('pedri', 'PEDRI', {
	face: {skin: SKIN2.fair, jawW: 0.86, chinW: 0.9, faceLen: 1.0, eyeW: 18.5, eyeH: 12.5, browW: 6.5, noseLen: 34, noseW: 1.05, mouthW: 0.95, nasolabial: 0.1, bags: 0.05},
	hair: {color: HAIR2.dark, hairline: -72, top: 14, front: 10, sides: 4, back: 6, length: 34, fade: true, locks: [{th: -0.2, len: 18, dir: 0.5, w: 16}, {th: 0.1, len: 20, dir: 0.4, w: 16}]},
	body: {height: 0.98, build: 0.86, arm: 0.9, leg: 0.95},
});
P('vannistelrooy', 'VAN NISTELROOY', {
	face: {skin: SKIN2.light, cheekW: 0.92, jawW: 1.0, chinW: 1.1, chinLen: 12, chinFwd: 0.7, faceLen: 1.12, eyeW: 15.5, eyeH: 10, hooded: 0.45, browW: 7, browAngle: -3, noseLen: 40, noseW: 1.05, noseProj: 28, noseHook: 0.4, mouthW: 1.05, cheekbones: 0.6},
	hair: {color: HAIR2.dark, hairline: -74, recede: 0.35, top: 6, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 1.08, build: 1.02},
});
P('scholes', 'SCHOLES', {
	face: {skin: SKIN2.pale, cheekW: 0.98, jawW: 0.95, chinW: 0.95, eyeW: 15.5, eyeH: 10, hooded: 0.4, eyeColor: '#6a8aa8', browW: 4.5, noseLen: 33, noseW: 1.05, mouthW: 0.95, flush: 0.3, marks: [{kind: 'dot', th: 0.5, y: 22, r: 1.4, color: '#c88a62', mirror: true}, {kind: 'dot', th: 0.6, y: 28, r: 1.2, color: '#c88a62', mirror: true}, {kind: 'dot', th: 0.42, y: 30, r: 1.3, color: '#c88a62', mirror: true}]},
	hair: {color: HAIR2.ginger, hairline: -74, recede: 0.3, top: 5, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 0.94, build: 0.96},
});
P('giggs', 'GIGGS', {
	face: {skin: SKIN2.tan, cheekW: 0.95, jawW: 0.98, chinW: 1.0, faceLen: 1.04, eyeW: 16, eyeH: 10.5, hooded: 0.4, browW: 7, noseLen: 35, noseW: 1.0, mouthW: 1.0, cheekbones: 0.5},
	hair: {color: HAIR2.black, hairline: -74, top: 12, front: 9, sides: 6, back: 8, length: 34, texture: 'wavy'},
	beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 12, moustache: 0.4},
	body: {height: 1.0, build: 0.95},
});
P('robertocarlos', 'R. CARLOS', {
	face: {skin: SKIN2.brown, craniumW: 1.04, cheekW: 1.04, jawW: 1.0, faceLen: 0.98, eyeW: 16.5, eyeH: 11, browW: 6.5, noseLen: 32, noseW: 1.35, noseProj: 20, noseTip: 1.3, mouthW: 1.15, lipUpper: 0.7, lipLower: 0.8, teethSize: 1.2, smileBase: 0.15},
	hair: {style: 'bald', color: HAIR2.black, hairline: -80, recede: 1, top: 0, front: 0, sides: 0, back: 0, length: 0, texture: 'smooth'},
	body: {height: 0.9, build: 1.06, leg: 1.18}, // the thighs
});
P('rivaldo', 'RIVALDO', {
	face: {skin: SKIN2.medium, cheekW: 0.9, jawW: 0.86, chinW: 0.9, chinLen: 10, faceLen: 1.12, eyeW: 15.5, eyeH: 10, hooded: 0.45, browW: 6, noseLen: 36, noseW: 1.25, noseProj: 23, mouthW: 1.1, teethSize: 1.4, smileBase: 0.1, cheekbones: 0.7, nasolabial: 0.5},
	hair: {color: HAIR2.black, hairline: -74, top: 9, front: 6, sides: 3, back: 4, length: 34, texture: 'curly'},
	body: {height: 1.04, build: 0.9},
});
P('barthez', 'BARTHEZ', {
	face: {skin: SKIN2.light, craniumW: 1.04, cheekW: 0.98, jawW: 0.95, faceLen: 1.02, eyeW: 16, eyeH: 10.5, browW: 5, noseLen: 36, noseW: 1.05, noseProj: 25, mouthW: 1.0, nasolabial: 0.4},
	hair: {style: 'bald', color: HAIR2.dark, hairline: -80, recede: 1, top: 0, front: 0, sides: 0, back: 0, length: 0, texture: 'smooth'},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1, top: 16, moustache: 0.5},
	body: {height: 0.98, build: 1.0},
});
P('xavi', 'XAVI', {
	face: {skin: SKIN2.fair, cheekW: 0.98, jawW: 0.98, chinW: 1.0, faceLen: 1.0, eyeW: 15.5, eyeH: 10.5, hooded: 0.4, browW: 8, browArch: 2, noseLen: 37, noseW: 1.15, noseProj: 26, noseHook: 0.3, mouthW: 0.95, lipUpper: 0.3, nasolabial: 0.4},
	hair: {color: HAIR2.dark, hairline: -72, recede: 0.35, top: 8, front: 6, sides: 3, back: 4, length: 34, part: -0.4},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1, top: 14, moustache: 0.4},
	body: {height: 0.9, build: 0.95},
});
add(variant(M.xavi, 'xavi@2009', {}));
P('iniesta', 'INIESTA', {
	face: {skin: SKIN2.pale, craniumW: 1.04, cheekW: 0.92, jawW: 0.88, chinW: 0.9, faceLen: 1.02, eyeW: 16, eyeH: 10.5, hooded: 0.35, browW: 4.5, browAngle: 3, noseLen: 34, noseW: 1.0, noseProj: 22, mouthW: 0.92, lipUpper: 0.2, cheekbones: 0.4},
	hair: {style: 'cap', color: '#7a5b3c', hairline: -64, recede: 0.9, top: 2, front: 2, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 0.9, build: 0.88},
});
add(variant(M.iniesta, 'iniesta@2009', {}));
add(variant(M.iniesta, 'iniesta@2010', {}));
P('kaka', 'KAKÁ', {
	face: {skin: SKIN2.fair, cheekW: 0.95, jawW: 0.95, chinW: 1.0, faceLen: 1.04, eyeW: 17, eyeH: 11.5, browW: 6.5, browArch: 4, noseLen: 34, noseW: 0.95, noseProj: 23, mouthW: 1.05, smileBase: 0.15, teethSize: 1.1},
	hair: {color: HAIR2.dark, hairline: -74, top: 10, front: 8, sides: 3, back: 4, length: 34, part: -0.3, locks: [{th: -0.15, len: 14, dir: 0.9, w: 16}]},
	body: {height: 1.04, build: 0.98},
});
P('salah', 'SALAH', {
	face: {skin: SKIN2.medium, cheekW: 0.98, jawW: 0.92, chinW: 0.95, faceLen: 1.0, eyeW: 17, eyeH: 11.5, browW: 7.5, noseLen: 35, noseW: 1.2, noseProj: 22, mouthW: 1.08, smileBase: 0.2, teethSize: 1.2},
	hair: {color: HAIR2.black, hairline: -72, top: 30, front: 20, sides: 26, back: 28, length: 42, texture: 'curly'},
	beard: {style: 'full', color: HAIR2.black, thick: 6, top: 12, moustache: 0.8},
	body: {height: 0.94, build: 0.98},
});
add(variant(M.salah, 'salah@2017', {}));
P('firmino', 'FIRMINO', {
	face: {skin: SKIN2.olive, cheekW: 0.95, jawW: 0.95, faceLen: 1.04, eyeW: 16, eyeH: 10.5, browW: 6.5, noseLen: 35, noseW: 1.2, mouthW: 1.25, teethSize: 1.6, smileBase: 0.35}, // the gleaming smile
	hair: {color: HAIR2.dark, hairline: -74, top: 12, front: 8, sides: 2, back: 4, length: 34, fade: true, texture: 'spiky'},
	beard: {style: 'short', color: HAIR2.dark, thick: 3, top: 14, moustache: 0.6},
	body: {height: 1.0, build: 0.98},
});
P('mane', 'MANÉ', {
	face: {skin: SKIN2.dark, craniumW: 1.02, cheekW: 0.96, jawW: 0.92, faceLen: 0.98, eyeW: 16.5, eyeH: 11, browW: 6, noseLen: 32, noseW: 1.35, noseProj: 19, noseTip: 1.3, mouthW: 1.12, lipUpper: 0.75, lipLower: 0.8, smileBase: 0.15},
	hair: {style: 'buzz', color: HAIR2.black, hairline: -78, top: 1, front: 1, sides: 1, back: 1, length: 34, texture: 'tight'},
	beard: {style: 'goatee', color: HAIR2.black, thick: 1.5, top: 30, moustache: 0.6},
	body: {height: 0.9, build: 0.96},
});
P('casillas', 'CASILLAS', {
	face: {skin: SKIN2.fair, cheekW: 0.96, jawW: 1.0, chinW: 1.02, faceLen: 1.04, eyeW: 16, eyeH: 10.5, hooded: 0.4, browW: 7.5, browAngle: 3, noseLen: 36, noseW: 1.05, noseProj: 24, mouthW: 1.0, nasolabial: 0.3},
	hair: {color: HAIR2.dark, hairline: -74, recede: 0.2, top: 10, front: 7, sides: 3, back: 4, length: 34, texture: 'spiky'},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1, top: 14, moustache: 0.4},
	body: {height: 1.04, build: 1.0},
});
P('sneijder', 'SNEIJDER', {
	face: {skin: SKIN2.light, craniumW: 1.04, cheekW: 1.04, jawW: 1.0, faceLen: 0.96, eyeW: 15.5, eyeH: 10, hooded: 0.4, eyeColor: '#6a8aa8', browW: 4.5, noseLen: 33, noseW: 1.1, mouthW: 0.98},
	hair: {color: HAIR2.dirty, hairline: -76, recede: 0.3, top: 4, front: 3, sides: 2, back: 3, length: 34, texture: 'tight'},
	beard: {style: 'stubble', color: HAIR2.light, thick: 1, top: 14, moustache: 0.3},
	body: {height: 0.9, build: 1.0},
});
P('bruno', 'BRUNO F.', {
	face: {skin: SKIN2.tan, cheekW: 0.95, jawW: 0.98, chinW: 1.0, faceLen: 1.04, eyeW: 16, eyeH: 10.5, hooded: 0.4, browW: 9, browArch: 4, noseLen: 36, noseW: 1.05, noseProj: 25, mouthW: 1.02, cheekbones: 0.5},
	hair: {color: HAIR2.black, hairline: -76, top: 10, front: 7, sides: 2, back: 4, length: 34, fade: true, part: -0.5},
	beard: {style: 'short', color: HAIR2.black, thick: 3, top: 14, moustache: 0.7},
	body: {height: 0.98, build: 0.95},
});
P('rashford', 'RASHFORD', {
	face: {skin: SKIN2.brown, cheekW: 0.98, jawW: 0.95, faceLen: 1.0, eyeW: 16.5, eyeH: 11, browW: 6.5, noseLen: 33, noseW: 1.3, noseProj: 20, mouthW: 1.08, lipUpper: 0.7, lipLower: 0.75},
	hair: {color: HAIR2.black, hairline: -76, top: 6, front: 4, sides: 1, back: 2, length: 34, fade: true, texture: 'tight'},
	beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 22, moustache: 0.5},
	body: {height: 1.02, build: 1.0},
});
P('henry', 'HENRY', {
	face: {skin: SKIN2.brown, cheekW: 0.95, jawW: 0.96, chinW: 1.0, chinLen: 6, faceLen: 1.08, eyeW: 16, eyeH: 10.5, hooded: 0.45, browW: 6, browArch: 3, noseLen: 35, noseW: 1.25, noseProj: 22, mouthW: 1.05, lipUpper: 0.6, lipLower: 0.7, cheekbones: 0.5},
	hair: {style: 'buzz', color: HAIR2.black, hairline: -76, recede: 0.4, top: 1, front: 1, sides: 1, back: 1, length: 34, texture: 'tight'},
	beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 22, moustache: 0.5},
	body: {height: 1.08, build: 1.0, leg: 1.08},
});
add(variant(M.henry, 'henry@2000', {}));
P('bergkamp', 'BERGKAMP', {
	face: {skin: SKIN2.light, cheekW: 0.92, jawW: 0.92, chinW: 0.95, chinLen: 6, faceLen: 1.06, eyeW: 15.5, eyeH: 10, hooded: 0.4, eyeColor: '#6a8aa8', browW: 4.5, noseLen: 36, noseW: 1.0, noseProj: 24, mouthW: 0.95, lipUpper: 0.2},
	hair: {color: '#b07b4a', hairline: -74, recede: 0.3, top: 7, front: 6, sides: 3, back: 4, length: 34, part: -0.4},
	body: {height: 1.02, build: 0.95},
});
P('lampard', 'LAMPARD', {
	face: {skin: SKIN2.light, craniumW: 1.04, cheekW: 1.06, jawW: 1.05, chinW: 1.05, faceLen: 1.0, eyeW: 15.5, eyeH: 10, hooded: 0.45, eyeColor: '#6a7f8f', browW: 6, noseLen: 34, noseW: 1.15, noseProj: 22, mouthW: 1.0, flush: 0.35},
	hair: {color: HAIR2.mid, hairline: -76, recede: 0.3, top: 5, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 1.0, build: 1.06},
});
P('drogba', 'DROGBA', {
	face: {skin: SKIN2.dark, craniumW: 1.02, cheekW: 1.0, jawW: 1.06, chinW: 1.05, faceLen: 1.04, eyeW: 16, eyeH: 10.5, browW: 6.5, noseLen: 34, noseW: 1.4, noseProj: 21, noseTip: 1.3, mouthW: 1.15, lipUpper: 0.75, lipLower: 0.85},
	hair: {color: HAIR2.black, hairline: -76, top: 10, front: 6, sides: 4, back: 6, length: 34, texture: 'curly'},
	beard: {style: 'short', color: HAIR2.black, thick: 2.5, top: 18, moustache: 0.7},
	body: {height: 1.08, build: 1.14, chest: 1.12, neck: 1.15},
});
P('terry', 'TERRY', {
	face: {skin: SKIN2.light, cheekW: 0.98, jawW: 1.12, chinW: 1.15, chinLen: 6, faceLen: 1.04, eyeW: 15, eyeH: 9.5, hooded: 0.5, browW: 6.5, browAngle: -4, noseLen: 38, noseW: 1.15, noseProj: 27, noseHook: 0.5, mouthW: 1.02, lipUpper: 0.2},
	hair: {color: HAIR2.dark, hairline: -76, recede: 0.3, top: 6, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 1.04, build: 1.1},
});
P('vinicius', 'VINI JR', {
	face: {skin: SKIN2.dark, cheekW: 0.95, jawW: 0.88, chinW: 0.9, faceLen: 1.0, eyeW: 17.5, eyeH: 12, browW: 6, browArch: 4, noseLen: 32, noseW: 1.35, noseProj: 19, mouthW: 1.2, teethSize: 1.25, smileBase: 0.25, lipUpper: 0.7, lipLower: 0.75},
	hair: {color: HAIR2.black, color2: '#d8b46a', hairline: -76, top: 16, front: 10, sides: 2, back: 4, length: 34, fade: true, texture: 'tight'},
	body: {height: 0.98, build: 0.9},
});
add(variant(M.vinicius, 'vinicius@2022', {}));

/* ============================== GENERIC ============================== */

const G = (key: string, name: string, o: Parameters<typeof makeChar>[2]) => add(makeChar(key, name, o));
G('extra1', 'PLAYER', {face: {skin: SKIN2.fair}, hair: {color: HAIR2.brown, top: 9}});
G('extra2', 'PLAYER', {face: {skin: SKIN2.brown, noseW: 1.3}, hair: {style: 'buzz', color: HAIR2.black, texture: 'tight'}, beard: {style: 'stubble', color: HAIR2.black}});
G('extra3', 'PLAYER', {face: {skin: SKIN2.pale, eyeColor: '#6a8aa8'}, hair: {color: HAIR2.blond, top: 8, texture: 'spiky'}});
G('extra4', 'PLAYER', {face: {skin: SKIN2.tan, jawW: 1.1}, hair: {color: HAIR2.black, quiff: 14, fade: true}, beard: {style: 'short', color: HAIR2.black, thick: 3, moustache: 0.6}});
G('extra5', 'PLAYER', {face: {skin: SKIN2.dark, noseW: 1.35}, hair: {color: HAIR2.black, texture: 'curly', top: 18}, body: {height: 1.08}});
G('extra6', 'PLAYER', {face: {skin: SKIN2.light}, hair: {style: 'bald', color: HAIR2.dark}, beard: {style: 'full', color: HAIR2.mid, thick: 5, moustache: 0.8}});
G('extra7', 'PLAYER', {face: {skin: SKIN2.olive}, hair: {color: HAIR2.dark, length: 90, sides: 10, back: 12, part: 0}, beard: {style: 'stubble', color: HAIR2.dark}});
G('extra8', 'PLAYER', {face: {skin: SKIN2.medium}, hair: {color: HAIR2.black, texture: 'cornrows', top: 4, sides: 2}, body: {build: 1.1}});
G('keeper', 'KEEPER', {face: {skin: SKIN2.fair, jawW: 1.05}, hair: {color: HAIR2.dark, top: 8}, body: {height: 1.1, build: 1.08}});
G('referee', 'REF', {face: {skin: SKIN2.light, age: 0.3}, hair: {style: 'bald', color: HAIR2.dark}, acc: {outfit: 'ref'}});
G('linesman', 'LINESMAN', {face: {skin: SKIN2.tan}, hair: {color: HAIR2.dark, top: 6}, acc: {outfit: 'ref'}});
G('journalist', 'REPORTER', {face: {skin: SKIN2.light}, hair: {color: HAIR2.brown, top: 8, part: -0.4}, acc: {glasses: {style: 'thin'}, outfit: 'suitGrey'}});
G('journalist2', 'REPORTER', {face: {skin: SKIN2.brown}, hair: {style: 'buzz', color: HAIR2.black}, beard: {style: 'short', color: HAIR2.black, thick: 3}, acc: {outfit: 'jacketBlack'}});
G('agent', 'AGENT', {face: {skin: SKIN2.tan, flush: 0.2}, hair: {color: HAIR2.black, top: 6, part: -0.5}, acc: {glasses: {style: 'rect', tint: '#1b1b1f'}, outfit: 'suitNavy'}, body: {build: 1.12}});
G('president', 'PRESIDENT', {face: {skin: SKIN2.light, age: 0.6, bags: 0.6}, hair: {color: HAIR2.white, top: 5, recede: 0.7}, acc: {outfit: 'suitTie'}, body: {build: 1.15}});

export const ROSTER: Record<string, Character> = {...CAST2, ...M};

/** Groups for model sheets / docs. */
export const GROUPS: Record<string, string[]> = {
	main: ['messi@2009', 'messi@2021', 'messi@2022', 'ronaldo@2003', 'ronaldo@2009', 'ronaldinho', 'r9', 'lewandowski@2010', 'mbappe@2017', 'robben', 'haaland@2020', 'haaland@2022', 'ibra@2000', 'gerrard', 'kolomuani', 'emimartinez', 'beckham'],
	coaches: ['ferguson', 'pep@2009', 'rijkaard', 'koeman', 'laporta', 'pellegrini', 'allardyce', 'klopp', 'solskjaer', 'wenger', 'mourinho', 'ancelotti'],
	players: ['pedri', 'vannistelrooy', 'scholes', 'giggs', 'zidane@1998', 'robertocarlos', 'rivaldo', 'barthez', 'xavi', 'iniesta', 'kaka', 'salah', 'firmino', 'mane', 'casillas', 'sneijder', 'bruno', 'rashford', 'henry', 'bergkamp', 'lampard', 'drogba', 'terry', 'benzema', 'vinicius', 'modric', 'mbappe', 'messi'],
	extras: ['extra1', 'extra2', 'extra3', 'extra4', 'extra5', 'extra6', 'extra7', 'extra8', 'keeper', 'referee', 'linesman', 'journalist', 'journalist2', 'agent', 'president'],
};
