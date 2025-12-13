document.addEventListener('DOMContentLoaded', function () {
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (footerPlaceholder) {
        let basePath = '';
        const isPagesDir = window.location.pathname.includes('/pages/');
        if (isPagesDir) {
            basePath = '../';
        }

        fetch(basePath + 'footer.html')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Footer not found.');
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
                }

                footerPlaceholder.innerHTML = tempDiv.innerHTML;
            })
            .catch(error => {
                console.error('Error loading footer:', error);
            });
    }
});