/**
 * Rig 2.0 data model. A character = FaceDNA + HairDNA + BeardDNA + BodyDNA.
 * Head space: origin at skull centre (ear height), y DOWN, z toward camera, units ≈ px at scale 1.
 */

export type FaceMark =
	| {kind: 'line'; th: number; y: number; pts: [number, number][]; w?: number; alpha?: number; mirror?: boolean}
	| {kind: 'dot'; th: number; y: number; r: number; color?: string; mirror?: boolean};

export type FaceDNA = {
	skin: string;
	/* skull */
	craniumW: number; // 1 = default
	cheekW: number;
	jawW: number;
	chinW: number;
	chinLen: number; // extra length below jaw (px)
	chinFwd: number; // 0..1 how far chin juts forward
	faceLen: number; // vertical stretch of the lower face
	foreheadH: number; // 1 = default
	/* eyes */
	eyeTh: number; // horizontal angle of each eye from centre (rad), ~0.42
	eyeY: number;
	eyeW: number; // half width
	eyeH: number; // open height
	eyeTilt: number; // + outer corner up
	hooded: number; // 0..1 upper-lid fold covering
	iris: number; // iris radius
	eyeColor: string;
	bags: number; // 0..1 lines under eyes
	/** eyelash flick at outer corner 0..1 (keep low for men) */
	lash?: number;
	/* brows */
	browY: number; // above eye (px)
	browW: number; // thickness
	browLen: number;
	browArch: number;
	browAngle: number; // + inner end up
	browGap: number; // extra spread
	/** one brow permanently higher (Ancelotti) */
	browAsym?: number;
	/* nose */
	noseLen: number;
	noseW: number;
	noseProj: number; // how far tip sticks out
	noseTip: number; // tip roundness
	noseHook: number; // bridge bump
	/* mouth */
	mouthY: number;
	mouthW: number;
	lipUpper: number; // upper lip thickness 0..1
	lipLower: number;
	teethSize: number; // 1 = default; Ronaldo ~1.3
	smileBase: number; // resting curve
	/* ears */
	earSize: number;
	earOut: number;
	/* extras */
	cheekbones: number; // 0..1 line under cheekbone
	nasolabial: number; // 0..1 smile folds
	age: number; // 0..1 forehead & crow's feet lines
	chinCleft?: boolean;
	marks?: FaceMark[];
	/** gap between front teeth (px), e.g. Ronaldinho, R9 */
	gap?: number;
	braces?: boolean;
	/** permanently red cheeks 0..1 (Ferguson) */
	flush?: number;
};

export type HairDNA = {
	style: 'cap' | 'bald' | 'buzz';
	color: string;
	/** colour for highlights / fades */
	color2?: string;
	/** forehead hairline height (head-space y), ~ -62 */
	hairline: number;
	/** temple recession 0..1 */
	recede: number;
	/** widow's peak 0..1 */
	peak: number;
	/** outward volume */
	top: number;
	front: number;
	sides: number;
	back: number;
	/** where hair ends at the back (y). -20 short, 40 neck, 130 shoulders */
	length: number;
	/** short faded sides (skin shows through) */
	fade?: boolean;
	texture: 'smooth' | 'curly' | 'spiky' | 'wavy' | 'tight' | 'cornrows';
	/** fringe locks hanging over forehead: angle-on-head th, length, direction (rad, 0 = down), width */
	locks?: {th: number; y?: number; len: number; dir: number; w: number}[];
	/** tall front volume (quiff), px */
	quiff?: number;
	/** quiff sweep direction -1..1 */
	quiffDir?: number;
	part?: number; // parting angle (rad) or undefined
	bun?: {y: number; z: number; r: number};
	/** strands framing the face for long hair */
	frame?: boolean;
	headband?: string;
	/** no hair above this y (horseshoe baldness, e.g. Zidane) */
	baldTop?: number;
};

export type BeardDNA = {
	style: 'none' | 'stubble' | 'short' | 'full' | 'goatee' | 'chin';
	color: string;
	/** thickness of the beard volume past the jaw (px) */
	thick: number;
	/** how high on cheeks (head y), ~10 */
	top: number;
	moustache: number; // 0..1
	/** soft stubble shadow around beard */
	shadow?: number;
};

export type BodyDNA = {
	height: number; // 1 = 4.8 heads tall standard
	build: number; // shoulder width
	chest: number; // chest depth
	neck: number; // neck thickness
	arm: number; // arm thickness
	leg: number;
	/** tattoo sleeve on right forearm/upper arm */
	tattoo?: 'sleeveR' | 'sleeveL' | 'both';
	headScale?: number;
};

export type Accessories = {
	glasses?: {style: 'round' | 'rect' | 'thin'; color?: string; tint?: string};
	cap?: {color: string; backwards?: boolean; text?: string; textColor?: string};
	/** chewing gum: jaw keeps moving (Ferguson) */
	chew?: boolean;
	/** default outfit when an episode doesn't give a kit (coaches) */
	outfit?: string;
};

export type Character = {
	key: string;
	name: string;
	face: FaceDNA;
	hair: HairDNA;
	beard: BeardDNA;
	body: BodyDNA;
	acc?: Accessories;
};

export type Expr = {
	browY: number; // + raise
	browAngle: number; // + inner up (sad/worried), - inner down (angry)
	browIn: number; // squeeze together
	lid: number; // 0 open .. 1 closed
	lidAngle: number; // + inner corner lower (angry)
	lidLow: number; // lower lid raise (smile / squint)
	eyeWide: number; // extra opening (shock)
	pupil: number;
	mouthW: number; // multiplier
	open: number;
	curve: number; // -1 frown .. 1 smile
	asym: number;
	teeth: number;
	lowerTeeth: number;
	jawDrop: number; // moves chin down (big open)
	cheek: number; // cheek raise (pushes eyes up, nasolabial deepen)
	sneer: number;
	blush: number;
	sweat: number;
	tears: number;
	vein: number;
	gloom: number;
};

export type HeadPose = {yaw: number; pitch: number; roll: number};

export type Light = {
	/** direction toward the key light in screen space (x right, y down), z toward camera */
	dir: [number, number, number];
	rim: string;
	rimAlpha: number;
	shadow: string; // shadow tint multiplier colour
	shadowAlpha: number;
	ambient?: string;
};
