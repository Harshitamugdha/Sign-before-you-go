// Publish dist/ to the gh-pages branch (GitHub Pages).
// The temporary git checkout lives in the system temp folder: inside OneDrive, git cannot read it.
import os from 'node:os';
import path from 'node:path';
import ghpages from 'gh-pages';

process.env.CACHE_DIR = path.join(os.tmpdir(), 'sign-before-you-go-gh-pages');

ghpages.publish('dist', { dotfiles: false }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log('Published to GitHub Pages.');
});
