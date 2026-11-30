export type HairStyle =
	| 'short'
	| 'quiff'
	| 'buzz'
	| 'curly'
	| 'long'
	| 'mohawk'
	| 'bald'
	| 'slick'
	| 'bun'
	| 'afro'
	| 'messy';

export type BeardStyle = 'none' | 'stubble' | 'short' | 'full' | 'goatee' | 'moustache';

/** What a person looks like. Kit is separate so anyone can wear any shirt. */
export type Look = {
	name: string;
	skin: string;
	hair: HairStyle;
	hairColor: string;
	beard?: BeardStyle;
	beardColor?: string;
	/** 0 = narrow round jaw, 1 = wide square jaw */
	jaw?: number;
	/** body height multiplier, 1 = default. Messi ~0.92, Ibra ~1.1 */
	height?: number;
	/** shoulder width multiplier */
	build?: number;
	eyeColor?: string;
	/** brow thickness multiplier */
	brow?: number;
	/** headband, captain armband etc */
	headband?: string;
	captain?: boolean;
};

export type KitPattern = 'plain' | 'stripes' | 'hoops' | 'sash' | 'halves' | 'sleeves' | 'center';

export type Kit = {
	shirt: string;
	/** second colour for the pattern */
	shirt2?: string;
	pattern?: KitPattern;
	shorts: string;
	socks: string;
	trim?: string;
	number?: number | string;
	numberColor?: string;
	boots?: string;
	/** goalkeeper gloves */
	gloves?: string;
	/** non-football outfits */
	style?: 'kit' | 'suit' | 'tracksuit' | 'hoodie' | 'coat' | 'jacket';
	/** keeper / long-sleeve kit */
	longSleeves?: boolean;
};

/** Joint angles in degrees, measured from straight down; positive = away from the body. */
export type Pose = {
	lUpper: number;
	lFore: number;
	rUpper: number;
	rFore: number;
	lThigh: number;
	lShin: number;
	rThigh: number;
	rShin: number;
	/** torso lean in degrees, + = to character's left (screen right when facing front) */
	lean: number;
	/** head tilt in degrees */
	tilt: number;
	/** vertical body offset (px), + = down (crouch), - = up (jump) */
	bob: number;
};

export type Expression = {
	browY: number; // + = raised
	browAngle: number; // + = inner ends up (sad/worried), - = inner ends down (angry)
	lidTop: number; // 0 open, 1 closed
	lidAngle: number; // + = inner corner lower (angry), - = outer lower (sad)
	lidBottom: number; // 0..0.6 lower lid push-up (smiling eyes)
	pupil: number; // pupil scale
	mouthW: number;
	mouthOpen: number; // 0..1
	mouthCurve: number; // -1 frown .. 1 smile
	mouthAsym: number; // -1..1 smirk
	teeth: number; // 0..1 teeth visibility
	blush: number;
	sweat: number;
	tears: number;
	vein: number;
	gloom: number; // dark shadow over eyes (dread)
};
