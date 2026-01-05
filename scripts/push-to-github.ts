import { getUncachableGitHubClient, getGitHubUsername, checkRepoExists, createRepository } from '../server/lib/github';
import { execSync } from 'child_process';

const REPO_NAME = 'daily-habits-app';
const REPO_DESCRIPTION = 'A React Native habit tracking app with Expo, featuring streak tracking, analytics dashboard, and Supabase integration';

async function main() {
  try {
    console.log('Getting GitHub username...');
    const username = await getGitHubUsername();
    console.log(`Logged in as: ${username}`);

    console.log(`Checking if repo "${REPO_NAME}" exists...`);
    const exists = await checkRepoExists(username, REPO_NAME);

    let repoUrl: string;

    if (exists) {
      console.log('Repository already exists, using existing repo');
      repoUrl = `https://github.com/${username}/${REPO_NAME}.git`;
    } else {
      console.log('Creating new repository...');
      const repo = await createRepository(REPO_NAME, REPO_DESCRIPTION, false);
      repoUrl = repo.clone_url;
      console.log(`Repository created: ${repo.html_url}`);
    }

    console.log('Configuring git remote...');
    try {
      execSync('git remote remove origin 2>/dev/null || true', { stdio: 'inherit' });
    } catch (e) {}
    
    execSync(`git remote add origin ${repoUrl}`, { stdio: 'inherit' });
    console.log(`Remote set to: ${repoUrl}`);

    console.log('Staging all changes...');
    execSync('git add -A', { stdio: 'inherit' });

    console.log('Creating commit...');
    try {
      execSync('git commit -m "feat: Daily Habits app with Supabase integration"', { stdio: 'inherit' });
    } catch (e) {
      console.log('No new changes to commit or commit failed');
    }

    console.log('Pushing to GitHub...');
    execSync('git push -u origin main --force', { stdio: 'inherit' });

    console.log('\n✅ Successfully pushed to GitHub!');
    console.log(`Repository URL: https://github.com/${username}/${REPO_NAME}`);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
