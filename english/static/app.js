// Multi-language support
const translations = {
    ja: {
        appTitle: '英語学習アプリ',
        wordList: '単語リスト',
        phraseList: 'フレーズリスト',
        flashcards: 'フラッシュカード',
        quiz: 'クイズ',
        switchToEnglish: 'English',
        switchToJapanese: '日本語',
        all: 'すべて',
        greetings: '挨拶',
        daily: '日常',
        business: 'ビジネス',
        travel: '旅行',
        food: '食べ物',
        shopping: 'ショッピング',
        emergency: '緊急',
        english: '英語',
        phonetic: '発音',
        japanese: '日本語',
        category: 'カテゴリー',
        examples: '例文',
        wordCards: '単語カード',
        phraseCards: 'フレーズカード',
        previous: '前へ',
        next: '次へ',
        flip: 'めくる',
        startQuiz: 'クイズを始める',
        score: 'スコア',
        selectAnswer: '答えを選んでください',
        correct: '正解！',
        wrong: '不正解',
        listen: '聞く'
    },
    en: {
        appTitle: 'English Learning App',
        wordList: 'Word List',
        phraseList: 'Phrase List',
        flashcards: 'Flashcards',
        quiz: 'Quiz',
        switchToEnglish: 'English',
        switchToJapanese: '日本語',
        all: 'All',
        greetings: 'Greetings',
        daily: 'Daily',
        business: 'Business',
        travel: 'Travel',
        food: 'Food',
        shopping: 'Shopping',
        emergency: 'Emergency',
        english: 'English',
        phonetic: 'Phonetic',
        japanese: 'Japanese',
        category: 'Category',
        examples: 'Examples',
        wordCards: 'Word Cards',
        phraseCards: 'Phrase Cards',
        previous: 'Previous',
        next: 'Next',
        flip: 'Flip',
        startQuiz: 'Start Quiz',
        score: 'Score',
        selectAnswer: 'Select your answer',
        correct: 'Correct!',
        wrong: 'Incorrect',
        listen: 'Listen'
    }
};

// Global variables
let currentLang = 'ja';
let words = [];
let currentCardIndex = 0;
let isFlipped = false;
let quizScore = 0;
let quizTotal = 0;
let currentAnswer = '';
let currentCardType = 'word';
let filteredCards = [];

// Initialize app on DOM load
document.addEventListener('DOMContentLoaded', function() {
    loadWords();
});

// Switch language
function switchLanguage(lang) {
    currentLang = lang;
    updateUILanguage();
}

// Update all UI text based on current language
function updateUILanguage() {
    const t = translations[currentLang];
    
    // Update title
    const titleElement = document.querySelector('h1');
    if (titleElement) {
        titleElement.textContent = t.appTitle;
    }
    
    // Update navigation buttons
    const navButtons = document.querySelectorAll('nav button');
    if (navButtons.length >= 4) {
        navButtons[0].textContent = t.wordList;
        navButtons[1].textContent = t.phraseList;
        navButtons[2].textContent = t.flashcards;
        navButtons[3].textContent = t.quiz;
    }
    
    // Update language toggle
    const langButton = document.getElementById('langToggle');
    if (langButton) {
        langButton.textContent = currentLang === 'ja' ? t.switchToEnglish : t.switchToJapanese;
    }
    
    // Update filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        const filter = btn.dataset.filter;
        if (filter && t[filter]) {
            btn.textContent = t[filter];
        }
    });
    
    // Update flashcard section
    const wordCardsBtn = document.querySelector('[onclick="switchCardType(\'word\')"]');
    const phraseCardsBtn = document.querySelector('[onclick="switchCardType(\'phrase\')"]');
    if (wordCardsBtn) wordCardsBtn.textContent = t.wordCards;
    if (phraseCardsBtn) phraseCardsBtn.textContent = t.phraseCards;
    
    const prevBtn = document.querySelector('.nav-btn:first-child');
    const nextBtn = document.querySelector('.nav-btn:last-child');
    const flipBtn = document.getElementById('flipBtn');
    if (prevBtn) prevBtn.textContent = t.previous;
    if (nextBtn) nextBtn.textContent = t.next;
    if (flipBtn) flipBtn.textContent = t.flip;
    
    // Update quiz section
    const startQuizBtn = document.getElementById('startQuizBtn');
    if (startQuizBtn) {
        startQuizBtn.textContent = t.startQuiz;
    }
    
    // Re-render current section with updated language
    const activeSection = document.querySelector('.section.active');
    if (activeSection) {
        const sectionId = activeSection.id;
        if (sectionId === 'word-list') {
            const activeFilter = document.querySelector('#word-list .filter-btn.active');
            const filter = activeFilter ? activeFilter.dataset.filter : 'all';
            displayWords(filter);
        } else if (sectionId === 'phrase-list') {
            const activeFilter = document.querySelector('#phrase-list .filter-btn.active');
            const filter = activeFilter ? activeFilter.dataset.filter : 'all';
            displayPhrases(filter);
        } else if (sectionId === 'flashcard') {
            displayCard(currentCardIndex);
        }
    }
}

// Show selected section
function showSection(section, filter = 'all') {
    // Hide all sections
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('active');
    });
    
    // Show selected section
    const selectedSection = document.getElementById(section);
    if (selectedSection) {
        selectedSection.classList.add('active');
    }
    
    // Update active nav button
    document.querySelectorAll('nav button').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Load content based on section
    if (section === 'word-list') {
        displayWords(filter);
    } else if (section === 'phrase-list') {
        displayPhrases(filter);
    } else if (section === 'flashcard') {
        switchCardType('word');
        loadFlashcard();
    } else if (section === 'quiz') {
        // Quiz will be loaded when start button is clicked
    }
}

// Load words from API
async function loadWords() {
    try {
        const response = await fetch('/api/words');
        words = await response.json();
        displayWords('all');
    } catch (error) {
        console.error('Error loading words:', error);
    }
}

// Display words in word list
function displayWords(filter) {
    const container = document.getElementById('wordCards');
    if (!container) return;
    
    const t = translations[currentLang];
    
    // Filter words
    let filtered = words.filter(word => word.type === 'word');
    if (filter !== 'all') {
        filtered = filtered.filter(word => word.category === filter);
    }
    
    // Update active filter button
    const filterButtons = document.querySelectorAll('#word-list .filter-btn');
    filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    // Generate HTML
    container.innerHTML = filtered.map(word => `
        <div class="word-card">
            <div class="word-header">
                <h3>${word.english}</h3>
                <button class="speak-btn" onclick="speak('${word.english}')">🔊</button>
            </div>
            <p class="phonetic">${word.phonetic || ''}</p>
            <p class="japanese">${word.japanese}</p>
            <p class="category">${t.category}: ${t[word.category] || word.category}</p>
            ${word.examples ? `
                <div class="examples">
                    <strong>${t.examples}:</strong>
                    ${word.examples.map(ex => `<p>• ${ex}</p>`).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Display phrases in phrase list
function displayPhrases(filter) {
    const container = document.getElementById('phraseCards');
    if (!container) return;
    
    const t = translations[currentLang];
    
    // Filter phrases
    let filtered = words.filter(word => word.type === 'phrase');
    if (filter !== 'all') {
        filtered = filtered.filter(word => word.category === filter);
    }
    
    // Update active filter button
    const filterButtons = document.querySelectorAll('#phrase-list .filter-btn');
    filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    // Generate HTML
    container.innerHTML = filtered.map(phrase => `
        <div class="word-card">
            <div class="word-header">
                <h3>${phrase.english}</h3>
                <button class="speak-btn" onclick="speak('${phrase.english}')">🔊</button>
            </div>
            <p class="phonetic">${phrase.phonetic || ''}</p>
            <p class="japanese">${phrase.japanese}</p>
            <p class="category">${t.category}: ${t[phrase.category] || phrase.category}</p>
            ${phrase.examples ? `
                <div class="examples">
                    <strong>${t.examples}:</strong>
                    ${phrase.examples.map(ex => `<p>• ${ex}</p>`).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Switch between word and phrase flashcards
function switchCardType(type) {
    currentCardType = type;
    currentCardIndex = 0;
    isFlipped = false;
    
    // Update active button
    document.querySelectorAll('.card-type-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[onclick="switchCardType('${type}')"]`)?.classList.add('active');
    
    loadFlashcard();
}

// Load flashcard
function loadFlashcard() {
    filteredCards = words.filter(word => word.type === currentCardType);
    currentCardIndex = 0;
    isFlipped = false;
    displayCard(0);
}

// Flip card
function flipCard() {
    isFlipped = !isFlipped;
    const card = document.getElementById('flashcard');
    if (card) {
        card.classList.toggle('flipped', isFlipped);
    }
}

// Next card
function nextCard() {
    if (currentCardIndex < filteredCards.length - 1) {
        currentCardIndex++;
        isFlipped = false;
        displayCard(currentCardIndex);
    }
}

// Previous card
function previousCard() {
    if (currentCardIndex > 0) {
        currentCardIndex--;
        isFlipped = false;
        displayCard(currentCardIndex);
    }
}

// Display specific card
function displayCard(index) {
    const card = document.getElementById('flashcard');
    const counter = document.getElementById('cardCounter');
    
    if (!card || !filteredCards || filteredCards.length === 0) {
        if (card) {
            card.innerHTML = '<div class="card-face front"><p>No cards available</p></div><div class="card-face back"><p>No cards available</p></div>';
        }
        if (counter) {
            counter.textContent = '0 / 0';
        }
        return;
    }
    
    const item = filteredCards[index];
    const t = translations[currentLang];
    
    // Remove flipped class
    card.classList.remove('flipped');
    isFlipped = false;
    
    // Update card content
    card.innerHTML = `
        <div class="card-face front">
            <div class="card-content">
                <h2>${item.english}</h2>
                <button class="speak-btn" onclick="speak('${item.english}')">🔊</button>
                <p class="phonetic">${item.phonetic || ''}</p>
            </div>
        </div>
        <div class="card-face back">
            <div class="card-content">
                <h2>${item.japanese}</h2>
                <p class="category">${t.category}: ${t[item.category] || item.category}</p>
                ${item.examples ? `
                    <div class="examples">
                        ${item.examples.map(ex => `<p>• ${ex}</p>`).join('')}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    // Update counter
    if (counter) {
        counter.textContent = `${index + 1} / ${filteredCards.length}`;
    }
}

// Load quiz
async function loadQuiz() {
    try {
        const response = await fetch('/api/quiz');
        const quizData = await response.json();
        
        quizScore = 0;
        quizTotal = quizData.questions ? quizData.questions.length : 1;
        currentAnswer = '';
        
        displayQuiz(quizData);
    } catch (error) {
        console.error('Error loading quiz:', error);
        // Display a sample quiz if API fails
        const sampleQuiz = {
            question: "What does 'Hello' mean in Japanese?",
            question_ja: "「Hello」は日本語で何を意味しますか？",
            choices: ["こんにちは", "ありがとう", "さようなら", "すみません"],
            correct: "こんにちは"
        };
        displayQuiz(sampleQuiz);
        quizTotal = 1;
    }
}

// Display quiz
function displayQuiz(quizData) {
    const quizContainer = document.getElementById('quizContainer');
    const t = translations[currentLang];
    
    if (!quizContainer) return;
    
    currentAnswer = quizData.correct || '';
    
    const question = currentLang === 'ja' ? (quizData.question_ja || quizData.question) : quizData.question;
    
    quizContainer.innerHTML = `
        <div class="quiz-question">
            <h3>${question}</h3>
        </div>
        <div class="quiz-choices">
            ${quizData.choices.map((choice, index) => `
                <button class="quiz-choice" onclick="selectAnswer('${choice}')">${choice}</button>
            `).join('')}
        </div>
        <div id="quizResult"></div>
        <div class="quiz-score">
            <p>${t.score}: <span id="score">${quizScore} / ${quizTotal}</span></p>
        </div>
    `;
    
    // Hide start button
    const startBtn = document.getElementById('startQuizBtn');
    if (startBtn) {
        startBtn.style.display = 'none';
    }
}

// Select answer
function selectAnswer(choice) {
    const resultDiv = document.getElementById('quizResult');
    const t = translations[currentLang];
    
    if (!resultDiv) return;
    
    // Disable all choice buttons
    document.querySelectorAll('.quiz-choice').forEach(btn => {
        btn.disabled = true;
        if (btn.textContent === currentAnswer) {
            btn.classList.add('correct');
        }
        if (btn.textContent === choice && choice !== currentAnswer) {
            btn.classList.add('wrong');
        }
    });
    
    // Check answer
    if (choice === currentAnswer) {
        quizScore++;
        resultDiv.innerHTML = `<p class="correct">${t.correct}</p>`;
        resultDiv.className = 'quiz-result correct';
    } else {
        resultDiv.innerHTML = `<p class="wrong">${t.wrong}</p>`;
        resultDiv.className = 'quiz-result wrong';
    }
    
    // Update score
    const scoreElement = document.getElementById('score');
    if (scoreElement) {
        scoreElement.textContent = `${quizScore} / ${quizTotal}`;
    }
    
    // Load next question after delay
    setTimeout(() => {
        loadQuiz();
    }, 2000);
}

// Text-to-speech function
function speak(text) {
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.9;
        utterance.pitch = 1;
        
        window.speechSynthesis.speak(utterance);
    } else {
        console.log('Speech synthesis not supported');
    }
}
