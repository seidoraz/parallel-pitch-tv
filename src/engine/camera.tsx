import React, {createContext, useContext} from 'react';

export type Cam = {x: number; y: number; zoom: number; rot: number};

type CamCtxT = {cam: Cam; W: number; H: number};
export const CamCtx = createContext<CamCtxT>({cam: {x: 540, y: 960, zoom: 1, rot: 0}, W: 1080, H: 1920});
export const useCam = () => useContext(CamCtx);

/**
 * A parallax layer. depth 1 = moves with the characters, 0 = locked to the
 * screen, 0.2 = far away background. Children are drawn in world coordinates
 * (same space as actors: 0..W, 0..H at zoom 1).
 */
export const Layer: React.FC<{depth?: number; children: React.ReactNode}> = ({depth = 1, children}) => {
	const {cam, W, H} = useCam();
	const z = 1 + (cam.zoom - 1) * depth;
	const cx = W / 2 + (cam.x - W / 2) * depth;
	const cy = H / 2 + (cam.y - H / 2) * depth;
	return (
		<g transform={`translate(${W / 2},${H / 2}) rotate(${cam.rot * depth}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
	);
};
