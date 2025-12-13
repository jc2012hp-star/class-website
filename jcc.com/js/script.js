document.addEventListener('DOMContentLoaded', async () => {
    // Function to calculate the relative path to the project root
    const getPathPrefix = () => {
        const path = window.location.pathname;
        // Determine if the current page is Index.html in the root, or a file inside the 'Pages' directory.
        // If the current path ends with '/Index.html' or is directly the root of the JCC folder.
        // This handles cases like:
        // - file:///C:/.../JCC/Index.html
        // - http://localhost/Index.html
        // - http://localhost/JCC/
        if (path.endsWith('/Index.html') || path.endsWith('/JCC/') || (!path.includes('/pages/') && path.split('/').pop().includes('.'))) {
            return './';
        }
        // If the path clearly indicates it's in a 'pages' subfolder, go up one level.
        if (path.includes('/pages/') || path.includes('/Pages/')) {
            return '../';
        }
        
        // Fallback for other scenarios, usually implies being in a deeper subfolder.
        return './';
    };

    const pathPrefix = getPathPrefix();
    console.log(`Calculated pathPrefix: ${pathPrefix}`);

    // Image Slider Functionality
    const sliderImages = document.querySelectorAll('.image-slider .slider-image');
    const prevSlideButton = document.getElementById('prev-slide');
    const nextSlideButton = document.getElementById('next-slide');
    let currentSlide = 0;
    let slideInterval; // Declare slideInterval here

    const showSlide = (index) => {
        sliderImages.forEach((slide, i) => {
            slide.classList.remove('active');
            if (i === index) {
                slide.classList.add('active');
            }
        });
    };

    const goToSlide = (index) => {
        currentSlide = index;
        showSlide(currentSlide);
        // Reset the auto-advance timer
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, 3000);
    };

    const nextSlide = () => {
        const newSlide = (currentSlide + 1) % sliderImages.length;
        goToSlide(newSlide);
    };

    const prevSlide = () => {
        const newSlide = (currentSlide - 1 + sliderImages.length) % sliderImages.length;
        goToSlide(newSlide);
    };

    if (sliderImages.length > 0) {
        showSlide(currentSlide); // Show the first slide initially
        slideInterval = setInterval(nextSlide, 3000); // Start auto-advance
    }

    if (prevSlideButton) {
        prevSlideButton.addEventListener('click', () => {
            prevSlide();
        });
    }

    if (nextSlideButton) {
        nextSlideButton.addEventListener('click', () => {
            nextSlide();
        });
    }

    // --- Dynamic Testimonials Carousel ---
    const loadTestimonials = async () => {
        const testimonialCarousel = document.querySelector('.testimonial-carousel');
        if (!testimonialCarousel) return;

        try {
            const response = await fetch(`${pathPrefix}js/testimonials.json`);
            if (!response.ok) {
                console.error(`Could not load testimonials.json. Status: ${response.status}`);
                return;
            }
            const testimonials = await response.json();

            // Clear existing static content
            testimonialCarousel.innerHTML = '';

            // Create and append testimonial cards
            testimonials.forEach(testimonial => {
                const card = document.createElement('div');
                card.className = 'testimonial-card';
                card.innerHTML = `
                    <div class="testimonial-header">
                        <img src="${pathPrefix}images/student-placeholder.png" alt="${testimonial.name}" class="testimonial-img">
                        <div class="testimonial-student-info">
                            <p class="testimonial-student-name">${testimonial.name}</p>
                            <p class="testimonial-course">${testimonial.course}</p>
                        </div>
                    </div>
                    <p class="testimonial-text">"${testimonial.text}"</p>
                    <div class="testimonial-social">
                        <a href="${testimonial.social.facebook}" class="social-icon facebook" target="_blank"><i class="fab fa-facebook-f"></i></a>
                        <a href="${testimonial.social.linkedin}" class="social-icon linkedin" target="_blank"><i class="fab fa-linkedin-in"></i></a>
                        <a href="${testimonial.social.twitter}" class="social-icon twitter" target="_blank"><i class="fab fa-x-twitter"></i></a>
                    </div>
                `;
                testimonialCarousel.appendChild(card);
            });

            // --- Carousel Logic for Infinite Loop ---
            const prevButton = document.getElementById('prev-testimonial');
            const nextButton = document.getElementById('next-testimonial');
            const cards = testimonialCarousel.querySelectorAll('.testimonial-card');
            const cardsToShow = 3;
            
            if (cards.length > cardsToShow) {
                const clones = [];
                for (let i = 0; i < cardsToShow; i++) {
                    const clone = cards[i].cloneNode(true);
                    clone.classList.add('clone');
                    testimonialCarousel.appendChild(clone);
                    clones.push(clone);
                }
            }

            let currentIndex = 0;
            let isTransitioning = false;
            const allCards = testimonialCarousel.querySelectorAll('.testimonial-card');

            const updateCarousel = (animate = true) => {
                if (allCards.length === 0) return;
                const cardWidth = allCards[0].offsetWidth + 30; // 30 for margin
                const offset = -currentIndex * cardWidth;
                
                testimonialCarousel.style.transition = animate ? 'transform 0.5s ease-in-out' : 'none';
                testimonialCarousel.style.transform = `translateX(${offset}px)`;
            };

            const slideNext = () => {
                if (isTransitioning || allCards.length <= cardsToShow) return;
                isTransitioning = true;
                currentIndex++;
                updateCarousel();

                testimonialCarousel.addEventListener('transitionend', () => {
                    isTransitioning = false;
                    if (currentIndex >= cards.length) {
                        currentIndex = 0;
                        updateCarousel(false);
                    }
                }, { once: true });
            };

            const slidePrev = () => {
                if (isTransitioning || allCards.length <= cardsToShow) return;
                isTransitioning = true;

                if (currentIndex === 0) {
                    currentIndex = cards.length;
                    updateCarousel(false);
                }

                setTimeout(() => {
                    currentIndex--;
                    updateCarousel();
                    testimonialCarousel.addEventListener('transitionend', () => {
                        isTransitioning = false;
                    }, { once: true });
                }, 50); // Small delay to ensure the non-animated jump completes
            };

            if (allCards.length > cardsToShow) {
                nextButton.addEventListener('click', slideNext);
                prevButton.addEventListener('click', slidePrev);
                setInterval(slideNext, 5000); // Auto-play
            }
            
            window.addEventListener('resize', () => {
                if(allCards.length > 0) {
                    updateCarousel(false)
                }
            });
            
            if(allCards.length > 0) {
                updateCarousel(false);
            }


        } catch (error) {
            console.error('Error loading or processing testimonials:', error);
        }
    };
    
    loadTestimonials();


    // --- डायनामिक रूप से हेडर और फुटर लोड करें ---
    const loadComponent = async (component, selector) => {
        const element = document.querySelector(selector);
        if (element) {
            try {
                const response = await fetch(`${pathPrefix}${component}`);
                if (response.ok) {
                    const data = await response.text();
                    element.innerHTML = data;
                } else {
                    console.error(`Could not load ${component}. Status: ${response.status}`);
                }
            } catch (error) {
                console.error(`Error fetching ${component}:`, error);
            }
        }
    };



    // --- Theme Toggling (Dark/Light Mode) ---
    // Moved to a separate function to be called after header is loaded
    // This ensures the theme-toggle button is in the DOM.

    // Initialize all other page logic AFTER components are loaded
    initializePageLogic(pathPrefix);

    // हेडर/फुटर लोड होने के बाद इवेंट लिस्नर को फिर से अटैच करें
    reinitializeEventListeners();

    // --- हेडर की ऊंचाई के आधार पर बॉडी पैडिंग को एडजस्ट करें ---
    const adjustBodyPadding = () => {
        const header = document.querySelector('header');
        if (header) {
            const headerHeight = header.offsetHeight;
            document.body.style.paddingTop = `${headerHeight}px`;
        }
    };

    // हेडर लोड होने के बाद और स्क्रीन का आकार बदलने पर पैडिंग एडजस्ट करें
    adjustBodyPadding();
    window.addEventListener('resize', adjustBodyPadding);
});



// Wrap all existing DOMContentLoaded logic into this function
const initializePageLogic = (pathPrefix) => {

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







    // Tabs functionality
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    if (tabButtons.length > 0 && tabContents.length > 0) {
        tabButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                event.preventDefault(); // Prevent default anchor behavior
                const tabId = button.getAttribute('data-tab');

                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                tabContents.forEach(content => {
                    if ('#' + content.id === tabId) {
                        content.classList.add('active');
                    } else {
                        content.classList.remove('active');
                    }
                });
            });
        });
    }





    // --- Captcha Functionality (Global) ---
    window.generateCaptcha = () => {
        const captchaQuestionEl = document.getElementById('captcha-question');
        console.log("generateCaptcha called. captchaQuestionEl:", captchaQuestionEl);
        if (!captchaQuestionEl) return;
        const num1 = Math.ceil(Math.random() * 15);
        const num2 = Math.ceil(Math.random() * 10);
        if (Math.random() > 0.5 && num1 > num2) {
            window.captchaAnswer = num1 - num2;
            captchaQuestionEl.innerText = `${num1} - ${num2} = ?`;
        } else {
            window.captchaAnswer = num1 + num2;
            captchaQuestionEl.innerText = `${num1} + ${num2} = ?`;
        }
    };
    // --- Back to Top Button ---
    const backToTopButton = document.getElementById('back-to-top-btn');

    if (backToTopButton) {
        window.addEventListener('scroll', () => {
            if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
                backToTopButton.classList.add('show');
            } else {
                backToTopButton.classList.remove('show');
            }
        });

        backToTopButton.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // FAQ Accordion functionality
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const answer = question.nextElementSibling;
            
            // Close other open answers
            faqQuestions.forEach(otherQuestion => {
                if (otherQuestion !== question && otherQuestion.classList.contains('active')) {
                    otherQuestion.classList.remove('active');
                    otherQuestion.nextElementSibling.classList.remove('show');
                }
            });

            // Toggle current answer
            question.classList.toggle('active');
            answer.classList.toggle('show');
        });
    });

    // --- Cookie Consent Banner ---
    const showCookieBanner = () => {
        // Check if consent has already been given
        if (localStorage.getItem('cookieConsent')) {
            return;
        }

        // Create banner elements
        const banner = document.createElement('div');
        banner.className = 'cookie-consent-banner';

        const message = document.createElement('p');
        // Use language data for the message
        const privacyPolicyLink = `<a href="${pathPrefix}privacy-policy.html">Privacy Policy</a>`;
        message.innerHTML = `We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies. ${privacyPolicyLink}.`;

        const acceptButton = document.createElement('button');
        acceptButton.className = 'cookie-btn';
        acceptButton.textContent = 'Accept';

        const declineButton = document.createElement('button');
        declineButton.className = 'cookie-btn decline';
        declineButton.textContent = 'Decline';

        // Add event listener to the accept button
        acceptButton.addEventListener('click', () => {
            localStorage.setItem('cookieConsent', 'true');
            banner.classList.remove('show');
        });

        declineButton.addEventListener('click', () => {
            localStorage.setItem('cookieConsent', 'declined'); // Or any other value
            banner.classList.remove('show');
        });

        // Append elements to the banner and banner to the body
        banner.appendChild(message);
        banner.appendChild(acceptButton);
        banner.appendChild(declineButton);
        document.body.appendChild(banner);

        // Use a timeout to allow the page to render before showing the banner
        setTimeout(() => banner.classList.add('show'), 500);
    };

    // Call the function to check and show the banner
    showCookieBanner();


    
    }; // End of initializePageLogic
/**
 * यह फ़ंक्शन हेडर और फुटर लोड होने के बाद चलाया जाता है।
 * यह डायनामिक रूप से लोड किए गए एलिमेंट्स (जैसे हैमबर्गर मेनू, रजिस्ट्रेशन बटन) पर इवेंट लिस्नर अटैच करता है।
 */
const reinitializeEventListeners = () => {
    // This function is now handled by headerLoader.js to avoid race conditions
};

// Chatbot Functionality (New Code)

// This array will act as our simple knowledge base, derived from Index.html
const chatbotKnowledgeBase = [
    {
        question: "What courses does JCC offer?",
        answer: "JCC offers a wide range of courses including Digital Literacy (RS-CIT), Financial Accounting (RS-CFA, Tally), Communication Skills (Spoken English, Personality Development, Foreign Languages), Digital Marketing, Graphic Design (DTP), Web Development (React, PHP), Office Skills (Advanced Excel, MOS), and Python Programming."
    },
    {
        question: "Who is the director of JCC?",
        answer: "The founder and director of JCC is Mr. Hemant Parihar."
    },
    {
        question: "What is JCC's mission?",
        answer: "JCC was founded in 2012 with the mission to provide quality computer education and skill development programs, aiming to prepare students for today's competitive job market."
    },
    {
        question: "Where is JCC located?",
        answer: "JCC is located at Jagdamba Computers & Competition Classes, Vinay Palace, 2nd Floor, Bagdi Road, Sojat Road."
    },
    {
        question: "What are the contact numbers for JCC?",
        answer: "You can contact JCC at 9680852789 (phone) or 7665854414 (WhatsApp)."
    },
    {
        question: "What is JCC's email address?",
        answer: "JCC's email address is jc2012hp@gmail.com."
    },
    {
        question: "Why should I choose JCC?",
        answer: "You should choose JCC for expert faculty, practical training, placement assistance, and valuable industry-recognized certifications."
    },
    {
        question: "What is RS-CIT?",
        answer: "RS-CIT is a Digital Literacy course offered by JCC, suitable for students, job seekers, seniors, teachers, homemakers, and small business owners."
    },
    {
        question: "Do you offer placement assistance?",
        answer: "Yes, JCC provides dedicated placement assistance to help students start their careers."
    },
    {
        question: "What kind of foreign languages can I learn?",
        answer: "JCC offers popular foreign languages like German, French, and Spanish."
    },
    {
        question: "What is RS-CFA?",
        answer: "RS-CFA is a Financial Accounting course offered by JCC. It's for aspiring accountants, business owners, students, and finance professionals."
    },
    {
        question: "Is Tally taught at JCC?",
        answer: "Yes, JCC offers RS-CFA with Tally Certification, Tally Professional, and RKCL Certified Tally Executive courses."
    },
    {
        question: "What web development courses are available?",
        answer: "JCC offers Web Development using React and Web Development using PHP."
    },
    {
        question: "What are your communication skills courses?",
        answer: "Our communication skills courses include Spoken English (Basic and Advanced), Personality Development, and Foreign Languages."
    },
    // Add more Q&A pairs based on the extracted content
    {
        question: "What is Digital Marketing Basic course about?",
        answer: "The Digital Marketing (Basic) course is for beginners who want to understand the fundamentals of digital marketing. It's suitable for students, small business owners, aspiring marketers, and professionals looking for a career change."
    },
    {
        question: "What is Digital Marketing Advanced course about?",
        answer: "The Digital Marketing (Advanced) course covers advanced strategies and tools for experienced marketers. It's for marketing professionals, entrepreneurs, SEO/SEM specialists, social media managers, and content strategists."
    },
    {
        question: "What is DTP course about?",
        answer: "Desktop Publishing (DTP) course is for aspiring graphic designers, office professionals, small business owners, freelancers, teachers, students, and marketing professionals."
    },
    {
        question: "What is Graphic Designing Basic course about?",
        answer: "Graphic Designing - Basic is for professional graphic designers, freelance designers, marketing and advertising professionals, illustrators, visual artists, social media content creators, art directors, creative leads, animators, and motion graphics artists."
    },
    {
        question: "What is Graphic Designing Advanced course about?",
        answer: "Graphic Designing – Advanced is for professional graphic designers, freelance designers, UI/UX designers, marketing and advertising professionals, product and packaging designers, illustrators, visual artists, social media content creators, art directors, creative leads, animators, and motion graphics artists."
    },
    {
        question: "What is Advanced Excel course about?",
        answer: "Advanced Excel course is for students, office administrators, financial analysts, accountants, marketing and sales professionals, project managers, data analysts, and small business owners."
    },
    {
        question: "What is Microsoft Office Specialist (MOS) course about?",
        answer: "The Microsoft Office Specialist (MOS) course is for students, job seekers, administrative professionals, business professionals, educators, trainers, IT professionals, and freelancers."
    },
    {
        question: "What is Python Programming Basic course about?",
        answer: "Python Programming (Basic) course is for beginners who want to learn the fundamentals of Python programming, covering key concepts like syntax, data types, control flow, and functions. It's suitable for beginner programmers, students, aspiring data scientists, and professionals in non-technical fields."
    },
    {
        question: "What is Advanced Python Programming course about?",
        answer: "Advanced Python Programming is for intermediate Python programmers, software developers, data scientists, machine learning engineers, back-end web developers, automation and DevOps engineers, research and academic professionals, financial analysts, quants, game developers, cloud computing and AI/ML developers, system architects, and technical leads."
    }
];

const chatbotToggler = document.querySelector(".chatbot-toggler");
const closeBtn = document.querySelector("#close-chatbot-btn");
const chatbox = document.querySelector(".chatbox");
const chatInput = document.querySelector(".chat-input textarea");
const sendChatBtn = document.querySelector("#send-btn");

let userMessage = null; // Variable to store user's message

const createChatLi = (message, className) => {
    // Create a chat <li> element with passed message and className
    const chatLi = document.createElement("li");
    chatLi.classList.add("chat", `${className}`);
    let chatContent = className === "outgoing" ? `<p></p>` : `<span class="fas fa-robot"></span><p></p>`;
    chatLi.innerHTML = chatContent;
    chatLi.querySelector("p").textContent = message;
    return chatLi; // return chat <li> element
}

const generateResponse = (chatElement) => {
    const messageElement = chatElement.querySelector("p");
    
    // Check if the user's message matches any in the knowledge base
    const userQuery = userMessage.toLowerCase().trim();
    let responseFound = false;

    for (const item of chatbotKnowledgeBase) {
        if (userQuery.includes(item.question.toLowerCase().trim())) {
            messageElement.textContent = item.answer;
            responseFound = true;
            break;
        }
    }

    if (!responseFound) {
        messageElement.textContent = "I'm sorry, I don't have information on that specific topic. Please try asking something else related to JCC courses or services.";
    }
    chatbox.scrollTo(0, chatbox.scrollHeight);
}

const handleChat = () => {
    userMessage = chatInput.value.trim(); // Get user entered message and remove extra whitespace
    if (!userMessage) return; // If chatInput is empty return from here

    // Clear the input textarea and set its height back to default
    chatInput.value = "";
    chatInput.style.height = `55px`;

    // Append the user's message to the chatbox
    chatbox.appendChild(createChatLi(userMessage, "outgoing"));
    chatbox.scrollTo(0, chatbox.scrollHeight);
    
    setTimeout(() => {
        // Display "Thinking..." message while waiting for the response
        const incomingChatLi = createChatLi("Thinking...", "incoming");
        chatbox.appendChild(incomingChatLi);
        chatbox.scrollTo(0, chatbox.scrollHeight);
        generateResponse(incomingChatLi);
    }, 600);
}

chatInput.addEventListener("input", () => {
    // Adjust the height of the input textarea based on its content
    chatInput.style.height = `55px`;
    chatInput.style.height = `${chatInput.scrollHeight}px`;
});

chatInput.addEventListener("keydown", (e) => {
    // If Enter key is pressed and the key is not Shift, and the input is not empty, handle the chat
    if(e.key === "Enter" && !e.shiftKey && userMessage) {
        e.preventDefault();
        handleChat();
    }
});

sendChatBtn.addEventListener("click", handleChat);

closeBtn.addEventListener("click", () => document.body.classList.remove("show-chatbot"));
chatbotToggler.addEventListener("click", () => document.body.classList.toggle("show-chatbot"));
