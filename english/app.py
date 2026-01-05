from flask import Flask, render_template, jsonify, request
import json
import random

app = Flask(__name__)

# 単語データベース（英語・日本語・例文）
words = [
    {
        "id": 1,
        "english": "apple",
        "phonetic": "ˈæpl",
        "japanese": "りんご",
        "example_en": "I eat an apple every day.",
        "example_ja": "私は毎日りんごを食べます。",
        "category": "food"
    },
    {
        "id": 2,
        "english": "book",
        "phonetic": "bʊk",
        "japanese": "本",
        "example_en": "She is reading a book.",
        "example_ja": "彼女は本を読んでいます。",
        "category": "object"
    },
    {
        "id": 3,
        "english": "beautiful",
        "phonetic": "ˈbjuːtɪfl",
        "japanese": "美しい",
        "example_en": "The sunset is beautiful.",
        "example_ja": "夕日が美しいです。",
        "category": "adjective"
    },
    {
        "id": 4,
        "english": "run",
        "phonetic": "rʌn",
        "japanese": "走る",
        "example_en": "I run in the park.",
        "example_ja": "私は公園で走ります。",
        "category": "verb"
    },
    {
        "id": 5,
        "english": "happy",
        "phonetic": "ˈhæpi",
        "japanese": "幸せな、嬉しい",
        "example_en": "I am happy today.",
        "example_ja": "今日は嬉しいです。",
        "category": "adjective"
    },
    {
        "id": 6,
        "english": "water",
        "phonetic": "ˈwɔːtər",
        "japanese": "水",
        "example_en": "I drink water every day.",
        "example_ja": "私は毎日水を飲みます。",
        "category": "food"
    },
    {
        "id": 7,
        "english": "study",
        "phonetic": "ˈstʌdi",
        "japanese": "勉強する",
        "example_en": "I study English every morning.",
        "example_ja": "私は毎朝英語を勉強します。",
        "category": "verb"
    },
    {
        "id": 8,
        "english": "friend",
        "phonetic": "frend",
        "japanese": "友達",
        "example_en": "My friend is very kind.",
        "example_ja": "私の友達はとても親切です。",
        "category": "person"
    },
    {
        "id": 9,
        "english": "keen to connect with",
        "phonetic": "kiːn tuː kəˈnekt wɪð",
        "japanese": "〜と繋がりたい、連絡を取りたい",
        "example_en": "I'm keen to connect with professionals in this field.",
        "example_ja": "この分野の専門家と繋がりたいです。",
        "category": "phrase"
    },
    {
        "id": 10,
        "english": "I would love to hear from you",
        "phonetic": "aɪ wʊd lʌv tuː hɪr frɒm juː",
        "japanese": "ぜひご連絡ください、お話を聞かせてください",
        "example_en": "If you have any questions, I would love to hear from you.",
        "example_ja": "ご質問があれば、ぜひご連絡ください。",
        "category": "phrase"
    },
    {
        "id": 11,
        "english": "particularly those who",
        "phonetic": "pərˈtɪkjələrli ðoʊz huː",
        "japanese": "特に〜な人々",
        "example_en": "I welcome feedback, particularly those who have experience in this area.",
        "example_ja": "特にこの分野で経験のある方からのフィードバックを歓迎します。",
        "category": "phrase"
    },
    {
        "id": 12,
        "english": "feel free to reach out",
        "phonetic": "fiːl friː tuː riːtʃ aʊt",
        "japanese": "お気軽にご連絡ください",
        "example_en": "Feel free to reach out if you need any assistance.",
        "example_ja": "何かお手伝いが必要な場合は、お気軽にご連絡ください。",
        "category": "phrase"
    }
]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/words', methods=['GET'])
def get_words():
    """全単語リストを取得"""
    return jsonify(words)

@app.route('/api/quiz', methods=['GET'])
def get_quiz():
    """ランダムなクイズ問題を取得"""
    word = random.choice(words)
    # 選択肢を生成（正解 + ランダムな3つ）
    choices = [word['japanese']]
    other_words = [w for w in words if w['id'] != word['id']]
    choices.extend([w['japanese'] for w in random.sample(other_words, min(3, len(other_words)))])
    random.shuffle(choices)
    
    return jsonify({
        'question': word['english'],
        'example': word['example_en'],
        'choices': choices,
        'answer': word['japanese']
    })

@app.route('/api/word/<int:word_id>', methods=['GET'])
def get_word(word_id):
    """特定の単語を取得"""
    word = next((w for w in words if w['id'] == word_id), None)
    if word:
        return jsonify(word)
    return jsonify({'error': 'Word not found'}), 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)
