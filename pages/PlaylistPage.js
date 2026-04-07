export class PlaylistPage {
  constructor(page) {
    this.page = page;
    this.searchInput = page.getByRole('textbox', { name: 'Search' });
    this.trackRows = page.locator('div').filter({ has: page.locator('input[type="checkbox"]') });
  }

  async goto() {
    await this.page.goto('/');
  }

  async searchFor(term) {
    await this.searchInput.fill(term);
    await this.page.waitForTimeout(500); 
  }

  async getVisibleTrackNames() {
    const texts = await this.trackRows.allTextContents();
    return texts.map(t => t.trim()).filter(t => t !== "");
  }

  async addTrack(trackName) {
    const allPlusButtons = this.page.getByRole('button', { name: '+' });
    const buttonCount = await allPlusButtons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = allPlusButtons.nth(i);
      if (await button.isVisible()) {
        const parentText = await button.locator('xpath=ancestor::div[1]').textContent();
        if (parentText && parentText.toLowerCase().includes(trackName.toLowerCase())) {
          console.log(`Adding track: ${trackName}`);
          await button.click();
          await this.page.waitForTimeout(400);
          return;
        }
      }
    }
    
    throw new Error(`Could not find + button for track: ${trackName}`);
  }

  async getTrackDuration(trackName) {
    let duration = "00:00";
    
    for (let attempt = 0; attempt < 3; attempt++) {
      duration = await this.page.evaluate((name) => {
        const paragraphs = Array.from(document.querySelectorAll('p'));
        let trackParagraph = null;
        for (const p of paragraphs) {
          const text = p.textContent.trim();
          if (text === name) {
            trackParagraph = p;
            break;
          }
        }
        
        if (!trackParagraph) {
          return "00:00";
        }
        
        let container = trackParagraph.parentElement;
        let attempts = 0;
        while (container && attempts < 5) {
          const allParagraphs = container.querySelectorAll('p');
          if (allParagraphs.length >= 2) {
            let foundTrackName = false;
            for (const p of allParagraphs) {
              const pText = p.textContent.trim();
              if (pText === name) {
                foundTrackName = true;
              }
              if (foundTrackName && /^\d{1,2}:\d{2}$/.test(pText)) {
                return pText;
              }
            }
          }
          container = container.parentElement;
          attempts++;
        }
        
        return "00:00";
      }, trackName);
      
      if (duration !== "00:00") {
        break;
      }
      
      if (attempt < 2) {
        await this.page.waitForTimeout(300);
      }
    }
    
    console.log(`getTrackDuration for "${trackName}": ${duration}`);
    return duration;
  }
}