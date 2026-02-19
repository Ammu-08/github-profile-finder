// GitHub API URL
const API_URL = 'https://api.github.com/users/';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const profileCard = document.getElementById('profileCard');
const loader = document.getElementById('loader');
const errorMsg = document.getElementById('errorMsg');
const darkModeToggle = document.getElementById('darkModeToggle');

// Event Listeners
searchBtn.addEventListener('click', searchUser);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchUser();
});
darkModeToggle.addEventListener('click', toggleDarkMode);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadDarkMode();
});

// Search User
async function searchUser() {
    const username = searchInput.value.trim();
    
    if (username === '') {
        showError('Please enter a GitHub username');
        return;
    }
    
    showLoader();
    hideError();
    hideProfile();
    
    try {
        const userData = await fetchUserData(username);
        const reposData = await fetchUserRepos(username);
        displayProfile(userData, reposData);
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoader();
    }
}

// Fetch User Data
async function fetchUserData(username) {
    const response = await fetch(`${API_URL}${username}`);
    
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('User not found. Please check the username.');
        } else {
            throw new Error('Failed to fetch user data. Please try again.');
        }
    }
    
    return await response.json();
}

// Fetch User Repositories
async function fetchUserRepos(username) {
    const response = await fetch(`${API_URL}${username}/repos?sort=stars&per_page=5`);
    
    if (!response.ok) {
        throw new Error('Failed to fetch repositories.');
    }
    
    return await response.json();
}

// Display Profile
function displayProfile(user, repos) {
    profileCard.innerHTML = `
        <div class="profile-header">
            <img src="${user.avatar_url}" alt="${user.name || user.login}" class="profile-avatar">
            <div class="profile-info">
                <h2 class="profile-name">${user.name || user.login}</h2>
                <a href="${user.html_url}" target="_blank" class="profile-username">@${user.login}</a>
                ${user.bio ? `<p class="profile-bio">${user.bio}</p>` : ''}
                ${user.location ? `<p class="profile-location">📍 ${user.location}</p>` : ''}
            </div>
        </div>
        
        <div class="profile-stats">
            <div class="stat-item">
                <div class="stat-value">${user.public_repos}</div>
                <div class="stat-label">Repositories</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${user.followers}</div>
                <div class="stat-label">Followers</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${user.following}</div>
                <div class="stat-label">Following</div>
            </div>
        </div>
        
        ${repos.length > 0 ? `
            <div class="repos-section">
                <h3 class="repos-title">Top Repositories</h3>
                <div class="repos-list">
                    ${repos.map(repo => `
                        <a href="${repo.html_url}" target="_blank" class="repo-item">
                            <div class="repo-name">${repo.name}</div>
                            <div class="repo-stats">
                                <span class="repo-stars">⭐ ${repo.stargazers_count}</span>
                                <span class="repo-forks">🔱 ${repo.forks_count}</span>
                            </div>
                            ${repo.description ? `<p class="repo-desc">${repo.description}</p>` : ''}
                        </a>
                    `).join('')}
                </div>
            </div>
        ` : ''}
        
        <a href="${user.html_url}" target="_blank" class="btn-view-profile">View Full Profile</a>
    `;
    
    profileCard.classList.add('show');
}

// Show Loader
function showLoader() {
    loader.classList.add('show');
}

// Hide Loader
function hideLoader() {
    loader.classList.remove('show');
}

// Show Error
function showError(message) {
    errorMsg.textContent = message;
    errorMsg.classList.add('show');
    setTimeout(() => hideError(), 5000);
}

// Hide Error
function hideError() {
    errorMsg.classList.remove('show');
}

// Hide Profile
function hideProfile() {
    profileCard.classList.remove('show');
}

// Dark Mode
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    darkModeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('darkMode', isDark);
}

function loadDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️';
    }
}
