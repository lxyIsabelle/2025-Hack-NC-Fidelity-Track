// --- Quiz Data Structure ---
const quizQuestions = [
    {
        question: "1. When do you think you'll need this money back?",
        definition: "Your **investment timeline** is how long you plan to keep your money invested. Longer timelines generally allow for higher risk.",
        options: [
            { text: "In the next year or two. (Short-term)", score: 1 },
            { text: "In five to ten years. (Mid-term)", score: 3 },
            { text: "In over ten years (e.g., retirement). (Long-term)", score: 5 }
        ]
    },
    {
        question: "2. If your investment dropped 20% next month, what would you do?",
        definition: "**Risk** is the chance that your investment will lose value. Your comfort level helps us find the right balance for you.",
        options: [
            { text: "Panic and sell everything immediately.", score: 1 },
            { text: "Worry, but keep holding on and check back later.", score: 3 },
            { text: "See it as a buying opportunity and invest more.", score: 5 }
        ]
    },
    {
        question: "3. Which of these investment types sounds most appealing to you?",
        options: [
            { 
                text: "Spreading my money across many different companies and industries.", 
                score: 2, 
                term: "Funds (ETFs/Mutual Funds)", 
                def: "A Fund is a collection of many different stocks and/or bonds. It's less risky than buying one stock, as it provides **diversification**." 
            },
            { 
                text: "Buying a small piece of a specific company I believe in.", 
                score: 4, 
                term: "Stocks", 
                def: "A Stock represents owning a tiny piece of a company. If the company does well, the value of your stock usually goes up." 
            }
        ]
    },
    {
        question: "4. Are you interested in investing in newer, more volatile assets like Bitcoin?",
        definition: "Cryptocurrency (or crypto) is a digital currency not controlled by a bank. It is high-risk but has potential for high rewards.",
        options: [
            { text: "Yes, I want the option to trade them (e.g., Bitcoin and Ethereum).", score: 5, cryptoInterest: true },
            { text: "No, I want to stick to more established, traditional investments.", score: 1, cryptoInterest: false }
        ]
    }
];

let currentQuestionIndex = 0;
let totalScore = 0;
let userCryptoInterest = false;
let selectedTerms = new Set(); // To store terms learned by the user

const quizContent = document.getElementById('quiz-content');
const resultsContent = document.getElementById('results-content');
const nextButton = document.getElementById('next-btn');


function startQuiz() {
    currentQuestionIndex = 0;
    totalScore = 0;
    userCryptoInterest = false;
    selectedTerms.clear();
    resultsContent.classList.add('hidden');
    quizContent.classList.remove('hidden');
    nextButton.textContent = 'Next Question →';
    nextButton.disabled = true;
    loadQuestion();
}

function loadQuestion() {
    if (currentQuestionIndex >= quizQuestions.length) {
        showResults();
        return;
    }

    const qData = quizQuestions[currentQuestionIndex];
    let html = `<div class="question-block">`;
    html += `<p class="question-text">${qData.question}</p>`;

    // Display general question definition if available
    if (qData.definition) {
        html += `<div class="definition">${qData.definition}</div>`;
    }

    // Add options
    qData.options.forEach((option, index) => {
        // Use a data attribute to store the index for easy retrieval later
        html += `
            <div 
                class="option" 
                data-index="${index}" 
                data-term="${option.term || ''}"
                data-def="${option.def || ''}"
                onclick="selectOption(this, ${option.score}, ${option.cryptoInterest || false})"
            >
                ${option.text}
            </div>
        `;
    });

    html += `</div>`;
    quizContent.innerHTML = html;
    nextButton.disabled = true; // Disable until an option is selected
}

function selectOption(element, score, cryptoInterest) {
    // Clear previous selection for this question
    const options = element.parentNode.querySelectorAll('.option');
    options.forEach(opt => opt.classList.remove('selected'));
    
    // Select the current option
    element.classList.add('selected');
    nextButton.disabled = false;
    
    // Store the data temporarily before moving to the next question
    element.parentNode.selectedScore = score;
    element.parentNode.selectedCrypto = cryptoInterest;

    // Store terms and definitions for the results screen
    const term = element.getAttribute('data-term');
    const def = element.getAttribute('data-def');
    if (term) {
        // Add or update the term/definition in the Set
        selectedTerms.add({ term, def });
    }
}

function nextQuestion() {
    const questionBlock = quizContent.querySelector('.question-block');
    
    // 1. Tally the score for the selected option
    const score = questionBlock.selectedScore;
    if (score !== undefined) {
        totalScore += score;
    }

    // 2. Check for crypto interest
    const crypto = questionBlock.selectedCrypto;
    if (crypto === true) {
        userCryptoInterest = true;
        // Add Crypto terms if selected
        selectedTerms.add({ 
            term: "Cryptocurrency (e.g., Bitcoin)", 
            def: "A digital currency that is very volatile (prices can jump up and down quickly). Used for high-risk, high-reward investing." 
        });
    }


    // 3. Move to the next question or results
    currentQuestionIndex++;
    loadQuestion();
}

function showResults() {
    quizContent.classList.add('hidden');
    nextButton.classList.add('hidden');
    resultsContent.classList.remove('hidden');

    let recommendation = {
        title: "Stocks & Funds Account",
        text: "Based on your balanced profile, we recommend starting with a portfolio focused on **Stocks** and **Funds**. This approach offers strong long-term growth potential while using diversification to help manage risk. It's the ideal path for most beginners.",
        cta: "Open Your Stocks & Funds Account"
    };
    
    // --- Determine Recommendation based on Score & Interest ---
    // Score determines risk/aggressiveness. CryptoInterest determines the inclusion of the asset class.
    
    if (userCryptoInterest === true && totalScore > 10) {
        // High interest and moderate/high risk tolerance
        recommendation = {
            title: "Stocks, Funds & Crypto Account",
            text: "Your profile suggests you're comfortable with volatility and interested in newer assets. We recommend an account that includes the option for **Stocks, Funds, and Cryptocurrencies**. This allows you to build a diversified base while allocating a small portion of your money to higher-risk digital assets.",
            cta: "Open My Stocks, Funds & Crypto Account"
        };
    } else if (totalScore < 8) {
         // Low risk tolerance, regardless of crypto interest
        recommendation = {
            title: "Conservative Funds Account",
            text: "Based on your focus on safety and shorter timeline, we recommend a more conservative portfolio heavily weighted toward **Funds**. This strategy prioritizes stability and helps minimize risk, which is important for beginners with a low-risk tolerance.",
            cta: "Open My Conservative Funds Account"
        };
    }
    
    // --- Build Results HTML ---
    let resultsHTML = `
        <div class="result-section">
            <h2>🎉 Your Personalized Investment Path</h2>
            <h3>Recommendation: ${recommendation.title}</h3>
            <p>${recommendation.text}</p>
        </div>
        
        <div class="result-section">
            <h2>Terms You Learned</h2>
            <p>You've already mastered these concepts from your quiz. You're ready for the next step!</p>
            <ul class="term-list">
    `;

    // Add learned terms to the list
    selectedTerms.forEach(item => {
        resultsHTML += `<li>${item.term} <span>${item.def}</span></li>`;
    });
    
    // Add the final term Portfolio (crucial for account opening)
    resultsHTML += `<li>Portfolio <span>The collection of all the investments you own (your stocks, funds, and any crypto).</span></li>`;

    resultsHTML += `</ul></div>`;
    
    // Final CTA button that connects to the account opening process
    resultsHTML += `
        <a href="account-opening-url-here" class="cta-button">
            ${recommendation.cta}
        </a>
        <p style="text-align:center; margin-top:15px; font-size:0.9em;">(This links directly to your smooth account setup)</p>
    `;

    resultsContent.innerHTML = resultsHTML;
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', startQuiz);