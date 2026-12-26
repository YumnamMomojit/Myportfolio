import {infer} from './fwe-model.js';
self.onmessage=({data:{role,row,credit}})=>self.postMessage(infer(role,row,credit));
self.postMessage('ready');
