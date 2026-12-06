// Control for sim-check.mjs: the same check on the page with letting go broken, so your krathong stays in your hands
// after the swipe instead of floating away. It must fail.
import { check, pageSim } from './sim-check.mjs';

const src = pageSim();
if (src.split('m.held = false;').length !== 2) throw new Error('control could not find the one place that lets your krathong go');
const broken = src.replace('m.held = false;', 'm.held = true;');
check(broken);
console.log('control passed: sim-check cannot tell a krathong that is never let go');
