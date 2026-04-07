import fs from 'fs';

const html = fs.readFileSync('fitness-tracker.html', 'utf8');

// 1. Extract CSS
const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
if (styleMatch) {
  let css = styleMatch[1];
  // Next.js tailwind setup is not there since we use pure css, but wait, tailwind was installed.
  // We can prefix our custom CSS with tailwind's @tailwind directives if we wanted, but let's just stick to raw CSS.
  fs.writeFileSync('src/app/globals.css', css.trim() + '\n');
  console.log('CSS extracted');
}

// 2. We can leave the JS/HTML extraction to Antigravity as it requires JSX restructuring.
