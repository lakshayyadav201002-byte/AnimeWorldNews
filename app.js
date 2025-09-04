// Anime Website Application - Fixed Version
class AnimeWebsite {
    constructor() {
        this.data = null;
        this.bookmarkedItems = new Set();
        this.currentTheme = 'light';
        this.lastUpdateTime = new Date();
        this.autoUpdateInterval = null;
        this.searchResults = [];
        this.allNews = [];
        this.allReleases = [];
        
        this.init();
    }

    async init() {
        await this.loadData();
        this.setupEventListeners();
        this.renderContent();
        this.startAutoUpdate();
        this.updateLastUpdateTime();
        this.initializeTheme();
    }

    // Load data from the provided JSON file
    async loadData() {
        try {
            const response = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/be0c7b496b516e8f78c4ac9d392fa3d0/4b666082-d63a-4d0c-9f5f-96c40daf1a2f/93d7796e.json');
            this.data = await response.json();
        } catch (error) {
            console.error('Error loading data:', error);
            // Fallback data if fetch fails
            this.data = this.getFallbackData();
        }
    }

    // Fallback data in case the fetch fails
    getFallbackData() {
        return {
            "website_info": {
                "name": "AnimeWorldUpdates",
                "description": "Your Ultimate Anime News & Community Hub",
                "features": ["Auto-updating anime news", "Latest anime releases with images", "Community updates and discussions"]
            },
            "latest_anime_releases": [
                {
                    "title": "Pokemon Concierge Part 2",
                    "release_date": "2025-09-04",
                    "status": "Released",
                    "genre": ["Animation", "Family", "Adventure"],
                    "description": "The beloved stop-motion series returns with more adventures at the Pokemon Resort."
                },
                {
                    "title": "Demon Slayer: Infinity Castle",
                    "release_date": "2025-09-12",
                    "status": "Upcoming",
                    "genre": ["Action", "Adventure", "Supernatural"],
                    "description": "The final movie arc featuring Tanjiro and the Hashira's battle against Muzan in the Infinity Castle."
                },
                {
                    "title": "My Hero Academia Season 8",
                    "release_date": "2025-10-04",
                    "status": "Upcoming",
                    "genre": ["Action", "Superhero", "School"],
                    "description": "The final season of the beloved superhero anime series."
                }
            ],
            "news_sources": [
                {
                    "name": "Anime News Network",
                    "url": "https://www.animenewsnetwork.com",
                    "rss_feed": "https://www.animenewsnetwork.com/all/rss.xml",
                    "description": "Leading source for anime industry news"
                },
                {
                    "name": "Crunchyroll News",
                    "url": "https://www.crunchyroll.com/news",
                    "description": "Official news from the world's largest anime streaming platform"
                }
            ],
            "hosting_platforms": [
                {
                    "name": "GitHub Pages",
                    "cost": "Free",
                    "features": ["Static site hosting", "Custom domains", "HTTPS", "CDN"],
                    "limitations": ["Static sites only", "100GB bandwidth/month"],
                    "setup_difficulty": "Easy",
                    "recommended": true
                },
                {
                    "name": "Netlify",
                    "cost": "Free tier available",
                    "features": ["Static site hosting", "Form handling", "Serverless functions"],
                    "limitations": ["100GB bandwidth/month", "300 build minutes/month"],
                    "setup_difficulty": "Very Easy",
                    "recommended": true
                }
            ]
        };
    }

    setupEventListeners() {
        // Navigation - Fixed
        document.querySelectorAll('.nav__link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.dataset.section;
                if (section) {
                    this.navigateToSection(section);
                }
            });
        });

        // Search functionality - Fixed
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleSearch(e.target.value);
            });
        }
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.handleSearch(searchInput.value));
        }

        // Theme toggle - Fixed
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }

        // Filters - Fixed
        const newsFilter = document.getElementById('news-filter');
        const releaseFilter = document.getElementById('release-filter');
        
        if (newsFilter) {
            newsFilter.addEventListener('change', (e) => this.filterNews(e.target.value));
        }
        
        if (releaseFilter) {
            releaseFilter.addEventListener('change', (e) => this.filterReleases(e.target.value));
        }

        // Refresh button
        const refreshBtn = document.getElementById('refresh-news');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshContent());
        }

        // Modal
        const modalClose = document.getElementById('modal-close');
        const modalBackdrop = document.getElementById('modal-backdrop');
        
        if (modalClose) modalClose.addEventListener('click', () => this.closeModal());
        if (modalBackdrop) modalBackdrop.addEventListener('click', () => this.closeModal());

        // Mobile menu toggle
        const navToggle = document.getElementById('nav-toggle');
        if (navToggle) {
            navToggle.addEventListener('click', () => this.toggleMobileMenu());
        }

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeModal();
        });
    }

    initializeTheme() {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.textContent = this.currentTheme === 'light' ? '🌙' : '☀️';
        }
    }

    navigateToSection(sectionName) {
        console.log(`Navigating to section: ${sectionName}`);
        
        // Update navigation
        document.querySelectorAll('.nav__link').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Show section
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('section--active');
        });
        
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('section--active');
        }

        // Clear search when navigating
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.value = '';
            this.clearSearchResults();
        }
    }

    renderContent() {
        this.allNews = this.generateNewsItems();
        this.allReleases = this.data.latest_anime_releases || [];
        
        this.renderFeaturedAnime();
        this.renderNews();
        this.renderReleases();
        this.renderRSSources();
        this.renderHostingPlatforms();
        this.updateStats();
    }

    renderFeaturedAnime() {
        const container = document.getElementById('featured-anime');
        if (!container || !this.data.latest_anime_releases) return;

        const featured = this.data.latest_anime_releases.slice(0, 3);
        container.innerHTML = featured.map(anime => `
            <div class="release-card" onclick="animeWebsite.showAnimeModal('${anime.title.replace(/'/g, "\\'")}')">
                <div class="release-card__image">🎬</div>
                <div class="release-card__content">
                    <div class="release-card__status release-card__status--${anime.status.toLowerCase().replace(/\s+/g, '')}">${anime.status}</div>
                    <h3 class="release-card__title">${anime.title}</h3>
                    <div class="release-card__date">${this.formatDate(anime.release_date)}</div>
                </div>
            </div>
        `).join('');
    }

    renderNews() {
        const container = document.getElementById('news-grid');
        if (!container) return;

        container.innerHTML = this.allNews.map(news => `
            <div class="news-card" data-category="${news.category}" data-id="${news.id}">
                <div class="news-card__header">
                    <span class="news-card__category">${news.category}</span>
                    <span class="news-card__time">${news.timeAgo}</span>
                </div>
                <h3 class="news-card__title">${news.title}</h3>
                <p class="news-card__excerpt">${news.excerpt}</p>
                <div class="news-card__footer">
                    <span class="news-card__source">${news.source}</span>
                    <button class="bookmark-btn ${this.bookmarkedItems.has(news.id) ? 'bookmarked' : ''}" 
                            onclick="animeWebsite.toggleBookmark('${news.id}')" 
                            title="Bookmark this news">
                        ${this.bookmarkedItems.has(news.id) ? '★' : '☆'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderReleases() {
        const container = document.getElementById('releases-grid');
        if (!container || !this.data.latest_anime_releases) return;

        container.innerHTML = this.data.latest_anime_releases.map(anime => `
            <div class="release-card" data-status="${anime.status}" onclick="animeWebsite.showAnimeModal('${anime.title.replace(/'/g, "\\'")}')">
                <div class="release-card__image">🎬</div>
                <div class="release-card__content">
                    <div class="release-card__status release-card__status--${anime.status.toLowerCase().replace(/\s+/g, '')}">${anime.status}</div>
                    <h3 class="release-card__title">${anime.title}</h3>
                    <div class="release-card__date">${this.formatDate(anime.release_date)}</div>
                    <div class="release-card__genres">
                        ${anime.genre.map(g => `<span class="genre-tag">${g}</span>`).join('')}
                    </div>
                    <p class="release-card__description">${anime.description}</p>
                </div>
            </div>
        `).join('');
    }

    renderRSSources() {
        const container = document.getElementById('rss-sources');
        if (!container || !this.data.news_sources) return;

        container.innerHTML = this.data.news_sources.map(source => `
            <div class="rss-source">
                <h4>${source.name}</h4>
                <p>${source.description}</p>
                ${source.rss_feed ? `<a href="${source.rss_feed}" target="_blank" class="rss-link">📡 RSS Feed</a><br>` : ''}
                ${source.url ? `<a href="${source.url}" target="_blank" class="rss-link">🌐 Website</a><br>` : ''}
                ${source.api_available ? `<span class="status status--success">✅ API Available</span>` : ''}
            </div>
        `).join('');
    }

    renderHostingPlatforms() {
        const container = document.getElementById('hosting-platforms');
        if (!container || !this.data.hosting_platforms) return;

        container.innerHTML = this.data.hosting_platforms.map(platform => `
            <div class="hosting-platform">
                <div class="platform-header">
                    <span class="platform-name">${platform.name}</span>
                    <span class="platform-cost">${platform.cost}</span>
                </div>
                <p class="platform-features"><strong>Features:</strong> ${platform.features.join(', ')}</p>
                ${platform.limitations ? `<p class="platform-limitations"><strong>Limitations:</strong> ${platform.limitations.join(', ')}</p>` : ''}
                <p class="platform-difficulty difficulty-${platform.setup_difficulty.toLowerCase().replace(/\s+/g, '')}">
                    <strong>Setup:</strong> ${platform.setup_difficulty}
                </p>
                ${platform.recommended ? '<span class="status status--success">⭐ Recommended</span>' : ''}
            </div>
        `).join('');
    }

    generateNewsItems() {
        const categories = ['releases', 'community', 'industry'];
        const sources = ['Anime News Network', 'Crunchyroll News', 'MyAnimeList', 'Reddit r/anime'];
        const newsTemplates = [
            { title: 'New Chainsaw Man Movie Trailer Released', excerpt: 'Studio MAPPA reveals stunning new footage from the upcoming Reze Arc movie adaptation.' },
            { title: 'Demon Slayer Movie Sets Box Office Records', excerpt: 'The Infinity Castle arc movie breaks opening weekend records across multiple countries.' },
            { title: 'Studio Bones Announces New Original Anime', excerpt: 'The acclaimed studio behind My Hero Academia is working on a mysterious new project.' },
            { title: 'Crunchyroll Expands Global Reach', excerpt: 'The streaming platform announces new partnerships in Southeast Asia and Latin America.' },
            { title: 'Anime Expo 2025 Guest List Revealed', excerpt: 'Major industry figures and voice actors confirmed for the largest anime convention.' },
            { title: 'One Piece Manga Reaches New Milestone', excerpt: 'Eiichiro Oda\'s epic series surpasses 500 million copies sold worldwide.' },
            { title: 'Pokemon Concierge Part 2 Now Streaming', excerpt: 'The stop-motion series continues with new adventures at the Pokemon Resort.' },
            { title: 'My Hero Academia Final Season Details', excerpt: 'Studio Bones reveals production details for the highly anticipated final season.' }
        ];

        return newsTemplates.map((template, index) => ({
            id: `news-${index}`,
            title: template.title,
            excerpt: template.excerpt,
            category: categories[index % categories.length],
            source: sources[index % sources.length],
            timeAgo: this.getRandomTimeAgo(),
            timestamp: Date.now() - Math.random() * 86400000 * 7 // Within last week
        }));
    }

    getRandomTimeAgo() {
        const options = ['2 min ago', '15 min ago', '1 hour ago', '3 hours ago', '1 day ago', '2 days ago'];
        return options[Math.floor(Math.random() * options.length)];
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }

    updateStats() {
        const totalNewsEl = document.getElementById('total-news');
        const totalReleasesEl = document.getElementById('total-releases');
        const totalSourcesEl = document.getElementById('total-sources');
        
        if (totalNewsEl) totalNewsEl.textContent = this.allNews.length;
        if (totalReleasesEl) totalReleasesEl.textContent = this.data.latest_anime_releases ? this.data.latest_anime_releases.length : 0;
        if (totalSourcesEl) totalSourcesEl.textContent = this.data.news_sources ? this.data.news_sources.length : 0;
    }

    handleSearch(query) {
        if (!query || !query.trim()) {
            this.clearSearchResults();
            return;
        }

        query = query.toLowerCase().trim();
        console.log(`Searching for: ${query}`);

        // Search and filter news
        const newsCards = document.querySelectorAll('.news-card');
        let foundNews = 0;
        newsCards.forEach(card => {
            const title = card.querySelector('.news-card__title').textContent.toLowerCase();
            const excerpt = card.querySelector('.news-card__excerpt').textContent.toLowerCase();
            
            if (title.includes(query) || excerpt.includes(query)) {
                card.style.display = 'block';
                card.style.opacity = '1';
                foundNews++;
            } else {
                card.style.display = 'none';
            }
        });

        // Search and filter releases
        const releaseCards = document.querySelectorAll('.release-card');
        let foundReleases = 0;
        releaseCards.forEach(card => {
            const title = card.querySelector('.release-card__title').textContent.toLowerCase();
            const description = card.querySelector('.release-card__description')?.textContent.toLowerCase() || '';
            
            if (title.includes(query) || description.includes(query)) {
                card.style.display = 'block';
                card.style.opacity = '1';
                foundReleases++;
            } else {
                card.style.display = 'none';
            }
        });

        console.log(`Search results: ${foundNews} news, ${foundReleases} releases`);
    }

    clearSearchResults() {
        document.querySelectorAll('.news-card, .release-card').forEach(card => {
            card.style.display = 'block';
            card.style.opacity = '1';
        });
    }

    filterNews(category) {
        console.log(`Filtering news by category: ${category}`);
        const newsCards = document.querySelectorAll('.news-card');
        newsCards.forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    filterReleases(status) {
        console.log(`Filtering releases by status: ${status}`);
        const releaseCards = document.querySelectorAll('#releases-grid .release-card');
        releaseCards.forEach(card => {
            const cardStatus = card.dataset.status;
            if (status === 'all' || cardStatus === status || 
                (status === 'upcoming' && cardStatus === 'Upcoming') ||
                (status === 'released' && cardStatus === 'Released')) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    toggleBookmark(newsId) {
        console.log(`Toggling bookmark for: ${newsId}`);
        if (this.bookmarkedItems.has(newsId)) {
            this.bookmarkedItems.delete(newsId);
        } else {
            this.bookmarkedItems.add(newsId);
        }
        
        // Update the bookmark button
        const bookmarkBtn = document.querySelector(`[data-id="${newsId}"] .bookmark-btn`);
        if (bookmarkBtn) {
            const isBookmarked = this.bookmarkedItems.has(newsId);
            bookmarkBtn.textContent = isBookmarked ? '★' : '☆';
            bookmarkBtn.classList.toggle('bookmarked', isBookmarked);
        }
    }

    showAnimeModal(animeTitle) {
        console.log(`Opening modal for: ${animeTitle}`);
        const anime = this.data.latest_anime_releases.find(a => a.title === animeTitle);
        if (!anime) return;

        const modalTitle = document.getElementById('modal-title');
        const modalBody = document.getElementById('modal-body');
        
        if (modalTitle) modalTitle.textContent = anime.title;
        if (modalBody) {
            modalBody.innerHTML = `
                <div class="anime-details">
                    <div class="anime-details__poster">🎬</div>
                    <div class="anime-details__info">
                        <p><strong>Release Date:</strong> ${this.formatDate(anime.release_date)}</p>
                        <p><strong>Status:</strong> <span class="status status--${anime.status === 'Released' ? 'success' : 'info'}">${anime.status}</span></p>
                        <p><strong>Genres:</strong> ${anime.genre.join(', ')}</p>
                        <p><strong>Description:</strong> ${anime.description}</p>
                    </div>
                </div>
            `;
        }

        const modal = document.getElementById('anime-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    closeModal() {
        const modal = document.getElementById('anime-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-color-scheme', this.currentTheme);
        
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.textContent = this.currentTheme === 'light' ? '🌙' : '☀️';
        }
        console.log(`Theme changed to: ${this.currentTheme}`);
    }

    toggleMobileMenu() {
        const navMenu = document.getElementById('nav-menu');
        if (navMenu) {
            navMenu.classList.toggle('nav__menu--active');
        }
    }

    startAutoUpdate() {
        this.autoUpdateInterval = setInterval(() => {
            this.refreshContent();
            this.updateLastUpdateTime();
            console.log('Auto-update triggered');
        }, 30000); // 30 seconds
    }

    refreshContent() {
        // Simulate content refresh
        this.allNews = this.generateNewsItems();
        this.renderNews();
        this.lastUpdateTime = new Date();
        this.updateLastUpdateTime();
        
        // Show visual feedback
        const refreshBtn = document.getElementById('refresh-news');
        if (refreshBtn) {
            const originalText = refreshBtn.textContent;
            refreshBtn.innerHTML = '<div class="loading"></div>';
            setTimeout(() => {
                refreshBtn.textContent = originalText;
            }, 1000);
        }
        
        console.log('Content refreshed');
    }

    updateLastUpdateTime() {
        const timeElement = document.getElementById('last-update-time');
        if (timeElement) {
            timeElement.textContent = this.lastUpdateTime.toLocaleTimeString();
        }
    }

    // Cleanup method
    destroy() {
        if (this.autoUpdateInterval) {
            clearInterval(this.autoUpdateInterval);
        }
    }
}

// Initialize the application
let animeWebsite;

document.addEventListener('DOMContentLoaded', () => {
    animeWebsite = new AnimeWebsite();
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (animeWebsite) {
        animeWebsite.destroy();
    }
});

// Additional CSS for search results and mobile menu
const additionalStyles = `
    .nav__menu--active {
        display: block !important;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: var(--color-surface);
        border-top: 1px solid var(--color-border);
        padding: var(--space-16);
        z-index: 100;
        box-shadow: var(--shadow-lg);
    }

    .nav__menu--active .nav__list {
        flex-direction: column;
        gap: var(--space-12);
    }

    .anime-details {
        display: grid;
        grid-template-columns: 120px 1fr;
        gap: var(--space-16);
        align-items: start;
    }

    .anime-details__poster {
        width: 120px;
        height: 160px;
        background: var(--color-bg-3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--font-size-3xl);
        border-radius: var(--radius-base);
        border: 2px solid var(--color-card-border);
    }

    .anime-details__info p {
        margin-bottom: var(--space-12);
        color: var(--color-text-secondary);
    }

    .anime-details__info strong {
        color: var(--color-text);
    }

    .bookmarked {
        color: var(--color-warning) !important;
    }

    .platform-limitations {
        font-size: var(--font-size-sm);
        color: var(--color-text-secondary);
        margin-bottom: var(--space-8);
    }

    .difficulty-veryeasy { color: var(--color-success); }

    @media (max-width: 480px) {
        .anime-details {
            grid-template-columns: 1fr;
        }

        .anime-details__poster {
            width: 100%;
            height: 200px;
        }
    }
`;

// Add additional styles to the page
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);