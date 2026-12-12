import { publicPaths } from '../navigation/feature-routes';
export function requiresLogin(path:string,authenticated:boolean):boolean { return !authenticated && !publicPaths.has(path) }
