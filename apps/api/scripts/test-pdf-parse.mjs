import fs from 'fs';
import { extractTextFromPdf } from '../src/modules/import/pdf-parser.ts';

const buf = fs.readFileSync('../mobile/assets/fixtures/sample-subscriptions.pdf');
const text = await extractTextFromPdf(buf);
console.log('length', text.length);
console.log(text);
