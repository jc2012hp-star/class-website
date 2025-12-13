document.addEventListener('DOMContentLoaded', function () {
    const headerPlaceholder = document.getElementById('header-placeholder');
    if (headerPlaceholder) {
        let basePath = '';
        const isPagesDir = window.location.pathname.includes('/pages/');
        if (isPagesDir) {
            basePath = '../';
        }

        fetch(basePath + 'header.html')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Header not found.');
                }
                return response.text();
            })
            .then(data => {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = data;

                if (isPagesDir) {
                    tempDiv.querySelectorAll('[href]').forEach(el => {
                        const href = el.getAttribute('href');
                        if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('tel:') && !href.startsWith('mailto:')) {
                            if (href.startsWith('Pages/')) {
                                el.setAttribute('href', href.substring(6));
                            } else if (href.indexOf('/') === -1) {
                                el.setAttribute('href', basePath + href);
                            }
                        }
                    });

                    tempDiv.querySelectorAll('[src]').forEach(el => {
                        const src = el.getAttribute('src');
                        if (src && !src.startsWith('http') && !src.startsWith('data:')) {
                            el.setAttribute('src', basePath + src);
                        }
                    });
                }

                headerPlaceholder.innerHTML = tempDiv.innerHTML;
                initializeHeaderAndNav();
                initializeLanguageSwitcher(basePath);

            })
            .catch(error => {
                console.error('Error loading header:', error);
            });
    }
});

function initializeHeaderAndNav() {
    // --- Hamburger and Mobile Nav Logic ---
    const hamburger = document.querySelector('.hamburger');
    const mainNav = document.getElementById('main-nav');
    
    if (hamburger && mainNav) {
        hamburger.addEventListener('click', () => {
            mainNav.classList.toggle('active');
        });
    }

    // --- Dropdown Logic for Mobile ---
    if(mainNav){
        mainNav.addEventListener('click', function(e) {
            const targetLink = e.target.closest('a');
            if(targetLink && targetLink.parentElement.classList.contains('dropdown')){
                if (window.innerWidth <= 1024) { // Only for mobile
                    if (targetLink.getAttribute('href') === '#') {
                        e.preventDefault();
                        const parentLi = targetLink.parentElement;
                        parentLi.classList.toggle('open');
                        
                        const siblings = Array.from(parentLi.parentElement.children);
                        siblings.forEach(sibling => {
                            if (sibling !== parentLi && sibling.classList.contains('open')) {
                                sibling.classList.remove('open');
                            }
                        });
                    }
                }
            }
        });
    }
}