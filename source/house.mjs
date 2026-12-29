// Puts the whole house together.
import {part} from './lib.mjs';import {N0} from './plan.mjs';import {shell} from './shell.mjs';import {street} from './street.mjs';import {rooms} from './rooms.mjs';
export const make=()=>{rooms();shell();street();part(N0)};
