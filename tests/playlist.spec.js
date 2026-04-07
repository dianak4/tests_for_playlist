import { test, expect } from '@playwright/test';
import { PlaylistPage } from '../pages/PlaylistPage';

// to handle the mm:ss -> seconds conversion logic
const mmssToSeconds = (timeStr) => {
  const [minutes, seconds] = timeStr.split(':').map(Number);
  return (minutes * 60) + seconds;
};

test.describe('Playlist App Functional Tests', () => {
  let playlistPage;

  test.beforeEach(async ({ page }) => {
    playlistPage = new PlaylistPage(page);
    await playlistPage.goto();
  });

  test('should filter tracks so only matching names are displayed', async () => {
    const searchTerm = 'Summer';
    await playlistPage.searchFor(searchTerm);
    const visibleRowTexts = await playlistPage.getVisibleTrackNames();
    expect(visibleRowTexts.length).toBeGreaterThan(0);
    for (const rowText of visibleRowTexts) {
      expect(rowText.toLowerCase()).toContain(searchTerm.toLowerCase());
    }
  });

  test('should add a track to the playlist when clicking the plus button', async () => {
    const trackName = 'Autumn Leaves';
    await playlistPage.addTrack(trackName);
    const emptyMessage = playlistPage.page.getByText('No tracks on playlist');
    await expect(emptyMessage).not.toBeVisible();
    const addedTrack = playlistPage.page.locator('p, li').filter({ hasText: new RegExp(trackName) }).last();
    await expect(addedTrack).toBeVisible();
  });

  test('should accurately calculate total playlist duration in seconds', async () => {
    const tracksToSelect = ['Summer Breeze', 'Autumn Leaves', 'Winter Winds'];
    let expectedTotalSeconds = 0;

    for (const trackName of tracksToSelect) {
      const durationText = await playlistPage.getTrackDuration(trackName);
      const durationSeconds = mmssToSeconds(durationText);
      console.log(`Track: ${trackName}, Duration Text: "${durationText}", Seconds: ${durationSeconds}`);
      expectedTotalSeconds += durationSeconds;
      await playlistPage.addTrack(trackName);
    }

    const totalLocator = playlistPage.page.locator('p').filter({ hasText: /^\d+$/ }).last();
    await expect(totalLocator).toHaveText(expectedTotalSeconds.toString(), { timeout: 5000 });
  });
});